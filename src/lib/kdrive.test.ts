// Copyright (c) 2026. Licensed under AGPLv3.
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import type { Note } from "@/types/note";
import type { SyncData, SyncNotesOptions } from "@/lib/sync-merge";

class MemoryStorage {
    private map = new Map<string, string>();
    getItem(key: string) { return this.map.has(key) ? this.map.get(key)! : null; }
    setItem(key: string, value: string) { this.map.set(key, String(value)); }
    removeItem(key: string) { this.map.delete(key); }
    clear() { this.map.clear(); }
}
vi.stubGlobal("localStorage", new MemoryStorage());
vi.stubGlobal("window", new EventTarget());

/** "desktop" sends with fetch; the phones go through CapacitorHttp. */
const device = vi.hoisted(() => ({ platform: "desktop", encryptionOn: false }));

// --- A small kDrive: one folder, files with ids and etags. Statuses and rules as the real API answered. ---

interface ServerFile { id: number; name: string; type: string; body: string; etag: string }
interface Reply { status: number; body: string; contentType: string }

const server = vi.hoisted(() => ({
    files: [] as ServerFile[],
    version: 0,
    token: "good-token",
    pageSize: 100,
    canUpload: true,
    uploads: [] as string[],
    /** Runs just before an upload is applied, once: another device writing in between. */
    beforeNextUpload: null as null | (() => void),
}));

const FOLDER_URL = "https://ksuite.infomaniak.com/11/kdrive/app/drive/22/files/33";

const put = (name: string, body: string) => {
    const etag = (++server.version).toString(16).padStart(16, "0");
    const existing = server.files.find((f) => f.name === name);
    if (existing) Object.assign(existing, { body, etag });
    else server.files.push({ id: 100 + server.version, name, type: "file", body, etag });
};
const fileNamed = (name: string) => server.files.find((f) => f.name === name);

const handle = (method: string, input: string, headers: Record<string, string>, body?: string): Reply => {
    const url = new URL(input);
    const reply = (status: number, value: unknown): Reply => ({ status, body: JSON.stringify(value), contentType: "application/json" });
    const error = (status: number) => reply(status, { result: "error" });
    if (url.origin !== "https://api.infomaniak.com") throw new Error(`unexpected host ${url.origin}`);
    if (headers.Authorization !== `Bearer ${server.token}`) return error(401);

    if (method === "GET" && url.pathname === "/3/drive/22/files/33") {
        return reply(200, { data: { id: 33, name: "Notas", type: "dir", capabilities: { can_upload: server.canUpload } } });
    }
    if (method === "GET" && url.pathname === "/3/drive/22/files/33/files") {
        const start = Number(url.searchParams.get("cursor") ?? 0);
        const end = start + server.pageSize;
        const more = end < server.files.length;
        const data = server.files.slice(start, end).map(({ id, name, type, etag }) => ({ id, name, type, etag }));
        return reply(200, { data, cursor: more ? String(end) : null, has_more: more });
    }
    if (method === "POST" && url.pathname === "/3/drive/22/upload") {
        const interfere = server.beforeNextUpload;
        server.beforeNextUpload = null;
        interfere?.();
        const query = url.searchParams;
        if (Number(query.get("total_size")) !== Buffer.byteLength(body ?? "", "utf8")) return error(422);
        const byId = query.get("file_id");
        const name = byId ? server.files.find((f) => String(f.id) === byId)?.name : query.get("file_name")!;
        if (!name) return error(404);
        const ifMatch = headers["If-Match"];
        if (ifMatch && !/^[0-9a-f]{16}$/.test(ifMatch)) return error(422);
        if (ifMatch && ifMatch !== fileNamed(name)?.etag) return error(412);
        if (!byId && query.get("directory_id") !== "33") return error(404);
        if (!byId && fileNamed(name) && query.get("conflict") !== "version") return error(409);
        put(name, body ?? "");
        server.uploads.push(name);
        return reply(200, { data: {} });
    }
    const id = /^\/2\/drive\/22\/files\/(\d+)(\/download)?$/.exec(url.pathname);
    const file = id && server.files.find((f) => String(f.id) === id[1]);
    if (!file) return error(404);
    if (method === "DELETE") {
        server.files = server.files.filter((f) => f !== file);
        return reply(200, { data: {} });
    }
    return { status: 200, body: file.body, contentType: "application/json" };
};

vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const { status, body } = handle(init.method!, url, init.headers as Record<string, string>, init.body as string | undefined);
    return new Response(body, { status });
});

/** What Capacitor hands back for application/json; see webdav-native.test.ts. */
const capacitorParse = (text: string): unknown => {
    if (device.platform === "android" && /^".*"$/.test(text.trim())) return text.trim().slice(1, -1);
    return JSON.parse(text);
};

vi.mock("@capacitor/core", () => ({
    Capacitor: { isNativePlatform: () => device.platform !== "desktop", getPlatform: () => device.platform },
    registerPlugin: () => ({}),
    CapacitorHttp: {
        request: async ({ method, url, headers, data }: { method: string; url: string; headers: Record<string, string>; data?: string }) => {
            const reply = handle(method, url, headers, data);
            return { status: reply.status, headers: { "Content-Type": reply.contentType }, data: capacitorParse(reply.body) };
        },
    },
}));
vi.mock("@tauri-apps/plugin-http", () => ({ fetch: (url: string, init: RequestInit) => fetch(url, init) }));
vi.mock("@/lib/platform", () => ({ isDesktopApp: () => device.platform === "desktop" }));
vi.mock("@/lib/note-storage", () => ({
    encryptData: async (text: string) => (device.encryptionOn ? Buffer.from(text, "utf8").toString("base64") : text),
    decryptData: async (text: string) => Buffer.from(text, "base64").toString("utf8"),
}));
vi.mock("@/lib/image-storage", () => ({
    isValidImagePath: () => true,
    resolveImagesToBase64: async () => [],
    restoreImagesFromBase64: async () => [],
}));

let kdrive: typeof import("@/lib/kdrive");

beforeAll(async () => {
    kdrive = await import("@/lib/kdrive");
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
});

beforeEach(() => {
    Object.assign(device, { platform: "desktop", encryptionOn: false });
    Object.assign(server, { files: [], version: 0, token: "good-token", pageSize: 100, canUpload: true, uploads: [], beforeNextUpload: null });
    kdrive.saveKDriveConfig({ folderUrl: FOLDER_URL, folderName: "Notas", token: "good-token" });
});

const note = (id: string, title = `Café ${id} 😀`): Note =>
    ({ id, title, content: "- [ ] leche\ny huevos", tags: [], isPinned: false, createdAt: 1765700000000, updatedAt: 1765700000123 }) as unknown as Note;
const syncData = (...notes: Note[]): SyncData => ({ notes, customTags: [], tombstones: [], tagChanges: [] });
const options: SyncNotesOptions = { lastSyncStartedAt: null };
const ids = (notes: Note[]) => notes.map((n) => n.id).sort();
const cloudIds = () => ids(JSON.parse(fileNamed("notes.json")!.body).notes);

describe("parseFolderUrl", () => {
    it.each([
        FOLDER_URL,
        "  https://ksuite.infomaniak.com/kdrive/app/drive/22/files/33  ",
        "https://kdrive.infomaniak.com/app/drive/22/files/33/",
        "https://ksuite.infomaniak.com/kdrive/app/drive/22/shared-with-me/33?sort=name",
    ])("reads %s", (url) => {
        expect(kdrive.parseFolderUrl(url)).toEqual({ driveId: "22", folderId: "33" });
    });

    it.each([
        ["not an address", "full address"],
        ["https://example.com/app/drive/22/files/33", "isn't a kDrive address"],
        ["https://infomaniak.com.example.com/app/drive/22/files/33", "isn't a kDrive address"],
        ["https://kdrive.infomaniak.com/app/share/22/5a3f6749-0000-0000-0000-000000000000", "shared link"],
        ["https://ksuite.infomaniak.com/11/kdrive/app/drive/22", "doesn't point to a folder"],
    ])("refuses %s", (url, message) => {
        expect(() => kdrive.parseFolderUrl(url)).toThrow(message);
    });
});

describe("probeKDrive", () => {
    it("returns the folder's name", async () => {
        expect(await kdrive.probeKDrive({ folderUrl: FOLDER_URL, token: "good-token" })).toBe("Notas");
    });

    it("explains a rejected token, a missing folder and a read-only one", async () => {
        await expect(kdrive.probeKDrive({ folderUrl: FOLDER_URL, token: "bad" })).rejects.toThrow("didn't accept that token");
        await expect(kdrive.probeKDrive({ folderUrl: FOLDER_URL.replace("33", "44"), token: "good-token" })).rejects.toThrow("Couldn't find that folder");
        server.canUpload = false;
        await expect(kdrive.probeKDrive({ folderUrl: FOLDER_URL, token: "good-token" })).rejects.toThrow("can't add files");
    });
});

describe("syncNotesWithKDrive", () => {
    it.each(["desktop", "android", "ios"])("reads back encrypted notes and the key on %s", async (platform) => {
        Object.assign(device, { platform, encryptionOn: true });
        const key = "QUJD+/Zx".repeat(11);
        await kdrive.syncNotesWithKDrive(syncData(note("a")), { ...options, masterKeyPayload: key });

        expect(await kdrive.checkKDriveMasterKey()).toEqual({ exists: true, payload: key });
        expect((await kdrive.syncNotesWithKDrive(syncData(), options)).notes).toEqual([note("a")]);
    });

    it.each(["desktop", "android", "ios"])("reads back unencrypted notes on %s", async (platform) => {
        device.platform = platform;
        await kdrive.syncNotesWithKDrive(syncData(note("a")), options);
        expect((await kdrive.syncNotesWithKDrive(syncData(), options)).notes).toEqual([note("a")]);
    });

    it("reports no key in an empty folder", async () => {
        expect(await kdrive.checkKDriveMasterKey()).toEqual({ exists: false, payload: null });
    });

    it("finds its files past the first page and leaves other files alone", async () => {
        put("prueba.txt", "abc");
        put("otro.txt", "def");
        server.pageSize = 1;
        await kdrive.syncNotesWithKDrive(syncData(note("a")), options);
        await kdrive.syncNotesWithKDrive(syncData(note("a"), note("b")), options);

        expect(cloudIds()).toEqual(["a", "b"]);
        expect(server.files.map((f) => f.name)).toEqual(["prueba.txt", "otro.txt", "notes.json"]);
        expect(fileNamed("prueba.txt")!.body).toBe("abc");
    });

    it("doesn't upload when nothing changed", async () => {
        await kdrive.syncNotesWithKDrive(syncData(note("a")), options);
        await kdrive.syncNotesWithKDrive(syncData(note("a")), options);
        expect(server.uploads).toEqual(["notes.json"]);
    });

    it.each([
        ["replaced", true],
        ["created", false],
    ])("merges a file another device %s during the sync", async (_, existsBefore) => {
        if (existsBefore) await kdrive.syncNotesWithKDrive(syncData(note("a")), options);
        server.beforeNextUpload = () => put("notes.json", JSON.stringify({ formatVersion: 2, notes: [note("a"), note("other")], customTags: [] }));

        const result = await kdrive.syncNotesWithKDrive(syncData(note("a"), note("mine")), options);

        expect(ids(result.notes)).toEqual(["a", "mine", "other"]);
        expect(cloudIds()).toEqual(["a", "mine", "other"]);
    });

    it("replaces the cloud copy with Keep Local, but never with nothing", async () => {
        await kdrive.syncNotesWithKDrive(syncData(note("a")), options);
        await expect(kdrive.syncNotesWithKDrive(syncData(), { ...options, forceResolution: "local" })).rejects.toThrow("Refusing");
        await kdrive.syncNotesWithKDrive(syncData(note("b")), { ...options, forceResolution: "local" });
        expect(cloudIds()).toEqual(["b"]);
    });

    it("reports a revoked token as a 401", async () => {
        server.token = "changed";
        await expect(kdrive.syncNotesWithKDrive(syncData(note("a")), options)).rejects.toMatchObject({ status: 401 });
    });
});

describe("the encryption password's key file", () => {
    it("is written, read back as stored, and deleted when encryption is turned off", async () => {
        const file = JSON.stringify({ v: 2, kdf: "argon2id", m: 47104, t: 1, p: 1, salt: "c2FsdA==", key: "a2V5" });
        expect(await kdrive.checkKDriveMasterKeyV2()).toBeNull();

        await kdrive.syncNotesWithKDrive(syncData(note("a")), { ...options, masterKeyV2: file });
        expect(await kdrive.checkKDriveMasterKeyV2()).toBe(file);

        await kdrive.syncNotesWithKDrive(syncData(note("a")), options);
        expect(await kdrive.checkKDriveMasterKeyV2()).toBe(file);

        await kdrive.syncNotesWithKDrive(syncData(note("a")), { ...options, masterKeyV2: null });
        expect(await kdrive.checkKDriveMasterKeyV2()).toBeNull();
        expect(cloudIds()).toEqual(["a"]);
    });
});

describe("deleteRemoteData", () => {
    it("deletes only the app's files", async () => {
        put("prueba.txt", "abc");
        await kdrive.syncNotesWithKDrive(syncData(note("a")), { ...options, masterKeyPayload: "QUJD", masterKeyV2: "{}" });
        await kdrive.deleteRemoteData();
        expect(server.files.map((f) => f.name)).toEqual(["prueba.txt"]);
    });
});
