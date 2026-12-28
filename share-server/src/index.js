// Copyright (c) 2026. Licensed under AGPLv3.
//
// The relay behind Open Keep's shared notes: a Cloudflare Worker with one
// Durable Object per shared note. It stores the latest encrypted copy of the
// note and a revision number, and never sees the key: that travels only after
// the "#" of an invitation link, which browsers don't send.
//
//   POST   /v1/shares/:id            create   {data}           -> {rev: 1}
//   GET    /v1/shares/:id?since=rev  read                      -> {rev, data?}
//   PUT    /v1/shares/:id            replace  {baseRev, data}  -> {rev}, or 409 {rev, data}
//   DELETE /v1/shares/:id            stop sharing for everyone (owner only)
//   GET    /i/:id                    the page an invitation link opens
//
// Every /v1 call carries "Authorization: Bearer <token>", derived from the
// note's key. Creating also needs X-Access-Code when ACCESS_CODE is set.
import { DurableObject } from "cloudflare:workers";
import { invitePage } from "./invite-page.js";

/** The longest note Open Keep allows fits, encrypted. A stored row can't pass 2 MB. */
const MAX_BODY_BYTES = 1024 * 1024;
/** How long a note whose sharing was stopped keeps answering "ended". It holds no content. */
const ENDED_RETENTION_MS = 180 * 24 * 60 * 60 * 1000;

const CORS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Access-Code, X-Owner-Token",
    "Access-Control-Max-Age": "86400",
};

// JSON sent as text: the phone apps' HTTP client would otherwise parse it itself.
const reply = (status, body) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { ...CORS, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
const fail = (status, error) => reply(status, { error });

const sha256 = async (text) => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

/** The body as text, or null when it's over the limit. Stops reading there. */
const readBody = async (request) => {
    if (!request.body) return "";
    const decoder = new TextDecoder();
    let size = 0;
    let text = "";
    for await (const chunk of request.body) {
        size += chunk.byteLength;
        if (size > MAX_BODY_BYTES) return null;
        text += decoder.decode(chunk, { stream: true });
    }
    return text + decoder.decode();
};

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

        if (request.method === "GET" && /^\/i\/[\w-]{22}$/.test(url.pathname)) return invitePage();
        if (request.method === "GET" && url.pathname === "/v1/info") {
            return reply(200, { service: "open-keep-share", needsCode: !!env.ACCESS_CODE });
        }
        // Lets the app check an access code when it's typed in, not at the first share.
        if (request.method === "GET" && url.pathname === "/v1/check-code") {
            return (await hasAccessCode(request, env)) ? reply(200, { ok: true }) : fail(403, "bad_access_code");
        }

        const match = /^\/v1\/shares\/([\w-]{22})$/.exec(url.pathname);
        if (!match) return fail(404, "no_such_page");

        const token = /^Bearer ([\w-]{43})$/.exec(request.headers.get("Authorization") ?? "")?.[1];
        if (!token) return fail(401, "bad_token");
        const share = env.SHARES.get(env.SHARES.idFromName(match[1]));
        const tokenHash = await sha256(token);

        let result;
        if (request.method === "GET") {
            result = await share.read(tokenHash, Number(url.searchParams.get("since")) || 0);
        } else if (request.method === "DELETE") {
            result = await share.end(tokenHash, await sha256(request.headers.get("X-Owner-Token") ?? ""));
        } else if (request.method === "POST" || request.method === "PUT") {
            const creating = request.method === "POST";
            if (creating && !(await hasAccessCode(request, env))) return fail(403, "bad_access_code");
            const text = await readBody(request);
            if (text === null) return fail(413, "too_large");
            let body;
            try {
                body = JSON.parse(text);
            } catch {
                return fail(400, "bad_request");
            }
            if (typeof body?.data !== "string" || !body.data) return fail(400, "bad_request");
            if (creating) {
                const ownerToken = request.headers.get("X-Owner-Token") ?? "";
                if (!/^[\w-]{43}$/.test(ownerToken)) return fail(400, "bad_request");
                result = await share.create(tokenHash, await sha256(ownerToken), body.data);
            } else {
                if (!Number.isInteger(body.baseRev)) return fail(400, "bad_request");
                result = await share.replace(tokenHash, body.baseRev, body.data);
            }
        } else {
            return fail(405, "bad_request");
        }
        return reply(result.status, result.body);
    },
};

/** Hashes are compared, so the time taken says nothing about the code. */
const hasAccessCode = async (request, env) =>
    !env.ACCESS_CODE || (await sha256(request.headers.get("X-Access-Code") ?? "")) === (await sha256(env.ACCESS_CODE));

/**
 * One shared note. SQL calls are synchronous, so each method runs from its read
 * to its write without another request in between.
 */
export class SharedNote extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.sql = ctx.storage.sql;
    }

    /** The note's row, or null. Doesn't create the table, so probing an unused id stores nothing. */
    row() {
        const hasTable = this.sql.exec("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'note'").toArray().length > 0;
        return hasTable ? this.sql.exec("SELECT * FROM note").toArray()[0] ?? null : null;
    }

    /** The row when the caller may use it, or the response that refuses. */
    open(tokenHash) {
        const row = this.row();
        if (!row) return { refused: { status: 404, body: { error: "not_found" } } };
        if (row.token_hash !== tokenHash) return { refused: { status: 403, body: { error: "bad_token" } } };
        if (row.ended) return { refused: { status: 410, body: { error: "ended" } } };
        return { row };
    }

    create(tokenHash, ownerHash, data) {
        if (this.row()) return { status: 409, body: { error: "exists" } };
        this.sql.exec("CREATE TABLE IF NOT EXISTS note (token_hash TEXT, owner_hash TEXT, rev INTEGER, data TEXT, ended INTEGER)");
        this.sql.exec("INSERT INTO note VALUES (?, ?, 1, ?, 0)", tokenHash, ownerHash, data);
        return { status: 201, body: { rev: 1 } };
    }

    read(tokenHash, since) {
        const { row, refused } = this.open(tokenHash);
        if (refused) return refused;
        return { status: 200, body: row.rev === since ? { rev: row.rev } : { rev: row.rev, data: row.data } };
    }

    replace(tokenHash, baseRev, data) {
        const { row, refused } = this.open(tokenHash);
        if (refused) return refused;
        // Someone else wrote first: hand back their copy, to be merged and sent again.
        if (row.rev !== baseRev) return { status: 409, body: { error: "changed", rev: row.rev, data: row.data } };
        this.sql.exec("UPDATE note SET rev = ?, data = ?", row.rev + 1, data);
        return { status: 200, body: { rev: row.rev + 1 } };
    }

    async end(tokenHash, ownerHash) {
        const { row, refused } = this.open(tokenHash);
        if (refused) return refused;
        if (row.owner_hash !== ownerHash) return { status: 403, body: { error: "not_owner" } };
        this.sql.exec("UPDATE note SET ended = 1, data = ''");
        await this.ctx.storage.setAlarm(Date.now() + ENDED_RETENTION_MS);
        return { status: 200, body: { ended: true } };
    }

    async alarm() {
        await this.ctx.storage.deleteAll();
    }
}
