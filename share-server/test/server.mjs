// Copyright (c) 2026. Licensed under AGPLv3.
// Runs the Worker locally (wrangler dev) and checks its whole protocol.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const CODE = "let-me-in";
const state = mkdtempSync(join(tmpdir(), "share-server-"));
const server = spawn(
    process.execPath,
    ["node_modules/wrangler/bin/wrangler.js", "dev", "--port", String(PORT), "--persist-to", state, "--var", `ACCESS_CODE:${CODE}`],
    { cwd: join(import.meta.dirname, ".."), stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, WRANGLER_SEND_METRICS: "false" } },
);
let log = "";
for (const stream of [server.stdout, server.stderr]) stream.on("data", (chunk) => { log += chunk; });

let passed = 0;
let failed = 0;
const check = (name, actual, expected) => {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (ok) passed++; else failed++;
    console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
};

const random = (bytes) => randomBytes(bytes).toString("base64url");
const id = random(16);
const token = random(32);
const owner = random(32);
const call = async (method, path, { auth = token, body, headers } = {}) => {
    const response = await fetch(BASE + path, {
        method,
        headers: { Authorization: `Bearer ${auth}`, ...headers },
        body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    return [response.status, await response.json()];
};
const share = `/v1/shares/${id}`;
const asOwner = { "X-Owner-Token": owner, "X-Access-Code": CODE };

try {
    for (let i = 0; ; i++) {
        if (await fetch(`${BASE}/v1/info`).then((r) => r.ok, () => false)) break;
        if (i > 120) throw new Error("The server didn't start");
        await new Promise((resolve) => setTimeout(resolve, 500));
    }

    check("info", await call("GET", "/v1/info"), [200, { service: "open-keep-share", needsCode: true }]);
    check("right access code", await call("GET", "/v1/check-code", { headers: asOwner }), [200, { ok: true }]);
    check("wrong access code", (await call("GET", "/v1/check-code"))[0], 403);
    check("read before create", await call("GET", share), [404, { error: "not_found" }]);
    check("create without the code", await call("POST", share, { body: { data: "a" }, headers: { "X-Owner-Token": owner } }), [403, { error: "bad_access_code" }]);
    check("create", await call("POST", share, { body: { data: "a" }, headers: asOwner }), [201, { rev: 1 }]);
    check("create twice", await call("POST", share, { body: { data: "b" }, headers: asOwner }), [409, { error: "exists" }]);
    check("read", await call("GET", share), [200, { rev: 1, data: "a" }]);
    check("read when up to date", await call("GET", `${share}?since=1`), [200, { rev: 1 }]);
    check("read with another token", await call("GET", share, { auth: random(32) }), [403, { error: "bad_token" }]);
    check("replace", await call("PUT", share, { body: { baseRev: 1, data: "b" } }), [200, { rev: 2 }]);
    check("replace an old version", await call("PUT", share, { body: { baseRev: 1, data: "c" } }), [409, { error: "changed", rev: 2, data: "b" }]);
    const race = await Promise.all(["x", "y", "z"].map((data) => call("PUT", share, { body: { baseRev: 2, data } })));
    check("only one of three writes at once wins", race.map(([status]) => status).sort(), [200, 409, 409]);
    check("replace with bad JSON", (await call("PUT", share, { body: "{" }))[0], 400);
    check("too large", await call("PUT", share, { body: { baseRev: 3, data: "x".repeat(1024 * 1024) } }), [413, { error: "too_large" }]);
    check("end without being the owner", await call("DELETE", share, { headers: { "X-Owner-Token": random(32) } }), [403, { error: "not_owner" }]);
    check("end", await call("DELETE", share, { headers: asOwner }), [200, { ended: true }]);
    check("read after it ended", await call("GET", share), [410, { error: "ended" }]);
    check("replace after it ended", (await call("PUT", share, { body: { baseRev: 3, data: "d" } }))[0], 410);

    const page = await fetch(`${BASE}/i/${id}`);
    check("invitation page", [page.status, (await page.text()).includes("openkeep://join")], [200, true]);
    check("CORS preflight", (await fetch(BASE + share, { method: "OPTIONS" })).headers.get("access-control-allow-origin"), "*");
} catch (error) {
    failed++;
    console.error(error, log);
} finally {
    server.kill();
    rmSync(state, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
