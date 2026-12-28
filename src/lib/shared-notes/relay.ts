// Copyright (c) 2026. Licensed under AGPLv3.
import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { t } from "@/lib/i18n";
import { UserFacingError } from "@/lib/user-facing-error";
import type { ShareInvite } from "./invite";
import { accessToken } from "./crypto";

/** Talks to the relay in share-server/. The protocol is described at the top of its src/index.js. */

/** The relay refused; `code` is its reason. */
export class RelayError extends Error {
    code: string;

    constructor(code: string) {
        super(`The shared notes server refused (${code})`);
        this.name = "RelayError";
        this.code = code;
    }
}

export interface RelayCopy {
    rev: number;
    /** Absent when the caller already has this revision. */
    data?: string;
}

const request = async (
    server: string,
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    headers: Record<string, string>,
    body?: unknown
): Promise<{ status: number; body: Record<string, unknown> }> => {
    const url = server + path;
    const data = body === undefined ? undefined : JSON.stringify(body);
    // Octet-stream is sent as is by CapacitorHttp; it may re-encode application/json.
    if (data !== undefined) headers = { ...headers, "Content-Type": "application/octet-stream" };
    let status: number;
    let text: unknown;
    try {
        if (Capacitor.isNativePlatform()) {
            const response = await CapacitorHttp.request({
                url, method, headers, data, responseType: "text", connectTimeout: 15_000, readTimeout: 20_000,
            });
            status = response.status;
            text = response.data;
        } else {
            const response = await fetch(url, {
                method, headers, body: data, cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(20_000),
            });
            status = response.status;
            text = await response.text();
        }
    } catch (error) {
        throw new UserFacingError(t("Couldn't reach the shared notes server. Check your connection."), { cause: error });
    }
    try {
        const parsed: unknown = typeof text === "string" ? JSON.parse(text) : text;
        if (parsed && typeof parsed === "object") return { status, body: parsed as Record<string, unknown> };
    } catch {
        // Not the relay's JSON, e.g. an error page or a Wi-Fi sign-in page: below.
    }
    throw new UserFacingError(t("That address didn't answer like a shared notes server."));
};

const refused = (body: Record<string, unknown>): RelayError =>
    new RelayError(typeof body.error === "string" ? body.error : "unknown");

const copyFrom = (body: Record<string, unknown>): RelayCopy => {
    if (typeof body.rev !== "number") throw new RelayError("unknown");
    return { rev: body.rev, data: typeof body.data === "string" ? body.data : undefined };
};

const sharePath = (invite: ShareInvite) => `/v1/shares/${invite.shareId}`;
const authorization = async (invite: ShareInvite) => ({ Authorization: `Bearer ${await accessToken(invite.key)}` });

/** Checks an address and access code before they're saved. Throws a user-facing message. */
export const probeRelay = async (server: string, accessCode: string): Promise<void> => {
    const info = await request(server, "GET", "/v1/info", {});
    if (info.body.service !== "open-keep-share") {
        throw new UserFacingError(t("That address didn't answer like a shared notes server."));
    }
    const code = await request(server, "GET", "/v1/check-code", { "X-Access-Code": accessCode });
    if (code.status !== 200) throw new UserFacingError(t("The server didn't accept that access code."));
};

export const createOnRelay = async (invite: ShareInvite, ownerToken: string, accessCode: string, data: string): Promise<RelayCopy> => {
    const headers = { ...await authorization(invite), "X-Owner-Token": ownerToken, "X-Access-Code": accessCode };
    const { status, body } = await request(invite.server, "POST", sharePath(invite), headers, { data });
    if (status !== 201) throw refused(body);
    return copyFrom(body);
};

export const readFromRelay = async (invite: ShareInvite, since = 0): Promise<RelayCopy> => {
    const { status, body } = await request(invite.server, "GET", `${sharePath(invite)}?since=${since}`, await authorization(invite));
    if (status !== 200) throw refused(body);
    return copyFrom(body);
};

/** Replaces the relay's copy if it's still `baseRev`. Otherwise returns the newer copy as `newer`. */
export const writeToRelay = async (
    invite: ShareInvite, baseRev: number, data: string
): Promise<{ rev: number } | { newer: RelayCopy }> => {
    const { status, body } = await request(invite.server, "PUT", sharePath(invite), await authorization(invite), { baseRev, data });
    if (status === 409) return { newer: copyFrom(body) };
    if (status !== 200) throw refused(body);
    return { rev: copyFrom(body).rev };
};

export const endOnRelay = async (invite: ShareInvite, ownerToken: string): Promise<void> => {
    const headers = { ...await authorization(invite), "X-Owner-Token": ownerToken };
    const { status, body } = await request(invite.server, "DELETE", sharePath(invite), headers);
    if (status === 200 || body.error === "ended" || body.error === "not_found") return;
    throw refused(body);
};
