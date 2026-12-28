// Copyright (c) 2026. Licensed under AGPLv3.
import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { encryptData, decryptData } from "@/lib/note-storage";
import { normalizeCloudMasterKeyPayload } from "@/lib/cloud-master-key";
import { V2_KEY_FILE_NAME } from "@/lib/cloud-key-v2";
import { isCloudCopyCurrent, parseSyncData, serializeSyncData, type CloudNotes } from "@/lib/sync-data";
import { emptySyncData, mergeSyncData, takeSide, type SyncData, type SyncMergeResult, type SyncNotesOptions } from "@/lib/sync-merge";
import { isDesktopApp } from "@/lib/platform";
import { findHeader, nativeResponseBody } from "@/lib/webdav";
import { t } from "@/i18n";
import { UserFacingError } from "@/lib/user-facing-error";

/**
 * Infomaniak kDrive sync, through its REST API (developer.infomaniak.com) with an
 * API token the user creates (scope "drive") and the address of one of their
 * folders. kDrive also speaks WebDAV, but not on every plan. Its public shared
 * links are read-only over HTTP, whatever permissions the link has.
 *
 * Phones and the desktop app only: the API doesn't answer CORS preflights, so a
 * browser refuses to send the token (see isKDriveSyncAvailable).
 *
 * The same files as every other provider, found by name in the folder. A
 * file's etag is a hash of its content, and an upload with If-Match is refused
 * (412) when the file has changed, so a write from another device is merged.
 */

const API = "https://api.infomaniak.com";
const NOTES_FILE_NAME = "notes.json";
const ENCRYPTED_KEY_FILE_NAME = "encrypted_master_key.json";

const FOLDER_URL_KEY = "kdrive-folder-url";
const FOLDER_NAME_KEY = "kdrive-folder-name";
const TOKEN_KEY = "kdrive-token";
export const KDRIVE_CONFIG_EVENT = "kdrive-config-updated";

/** How many times a sync re-reads and re-merges when another device wrote in between. */
const MAX_SYNC_ATTEMPTS = 3;

/** Browsers can't reach the API (no CORS), so the web app doesn't offer kDrive. */
export const isKDriveSyncAvailable = (): boolean => Capacitor.isNativePlatform() || isDesktopApp();

export interface KDriveFolder {
    driveId: string;
    folderId: string;
}

export interface KDriveConfig {
    /** The folder's address, as copied from kDrive in a browser. */
    folderUrl: string;
    folderName: string;
    token: string;
}

/** An API response outside 2xx; `status` lets callers tell auth, permission and not-found apart. */
export class KDriveHttpError extends Error {
    status: number;

    constructor(status: number) {
        super(`kDrive request failed (${status})`);
        this.name = "KDriveHttpError";
        this.status = status;
    }
}

/** A write lost to another device's write. The sync re-reads and merges again. */
class KDriveChangedError extends Error {
    constructor() {
        super("The notes file changed in kDrive during sync");
        this.name = "KDriveChangedError";
    }
}

// --- Config -----------------------------------------------------------------

/**
 * Reads the drive and folder ids from a folder's address, such as
 * https://ksuite.infomaniak.com/123/kdrive/app/drive/456/files/789. Throws a
 * user-facing message when it isn't one.
 */
export const parseFolderUrl = (input: string): KDriveFolder => {
    let url: URL;
    try {
        url = new URL(input.trim());
    } catch {
        throw new Error(t("Paste the folder's full address from kDrive. It starts with https://"));
    }
    if (url.protocol !== "https:" || !/(^|\.)infomaniak\.com$/.test(url.hostname)) {
        throw new Error(t("That isn't a kDrive address. Open the folder in kDrive in your browser and copy its address."));
    }
    if (url.pathname.includes("/app/share/")) {
        throw new Error(t("That's a shared link, which kDrive only lets apps read. Open the folder in kDrive and copy its address instead."));
    }
    const match = /\/app\/drive\/(\d+)\/(?:[a-z-]+\/)+(\d+)\/?$/.exec(url.pathname);
    if (!match) {
        throw new Error(t("That address doesn't point to a folder. Open the folder in kDrive and copy its address."));
    }
    return { driveId: match[1], folderId: match[2] };
};

export const readKDriveConfig = (): KDriveConfig | null => {
    const folderUrl = localStorage.getItem(FOLDER_URL_KEY);
    const token = localStorage.getItem(TOKEN_KEY);
    if (!folderUrl || !token) return null;
    return { folderUrl, folderName: localStorage.getItem(FOLDER_NAME_KEY) ?? "", token };
};

/** The last connection's folder (kept after a disconnect), to pre-fill the form. */
export const readKDriveFolderUrl = (): string => localStorage.getItem(FOLDER_URL_KEY) ?? "";

export const saveKDriveConfig = (config: KDriveConfig): void => {
    localStorage.setItem(FOLDER_URL_KEY, config.folderUrl);
    localStorage.setItem(FOLDER_NAME_KEY, config.folderName);
    localStorage.setItem(TOKEN_KEY, config.token);
    window.dispatchEvent(new Event(KDRIVE_CONFIG_EVENT));
};

/** Forgets the token. The folder stays to pre-fill the form; `everything` removes it too. */
export const clearKDriveConfig = (everything = false): void => {
    localStorage.removeItem(TOKEN_KEY);
    if (everything) {
        localStorage.removeItem(FOLDER_URL_KEY);
        localStorage.removeItem(FOLDER_NAME_KEY);
    }
    window.dispatchEvent(new Event(KDRIVE_CONFIG_EVENT));
};

// --- HTTP -------------------------------------------------------------------

interface KDriveResponse {
    status: number;
    body: string;
}

/** One request. Never throws for an HTTP status, only when kDrive can't be reached. */
const kDriveRequest = async (
    token: string,
    method: "GET" | "POST" | "DELETE",
    path: string,
    options: { body?: string; headers?: Record<string, string> } = {}
): Promise<KDriveResponse> => {
    const url = API + path;
    const headers: Record<string, string> = { Authorization: `Bearer ${token}`, ...options.headers };
    // Octet-stream is sent as is by CapacitorHttp; it may re-encode application/json.
    if (options.body !== undefined) headers["Content-Type"] = "application/octet-stream";

    try {
        if (Capacitor.isNativePlatform()) {
            const response = await CapacitorHttp.request({ url, method, headers, data: options.body, responseType: "text" });
            return {
                status: response.status,
                body: nativeResponseBody(response.data, findHeader(response.headers, "content-type")),
            };
        }
        // Desktop: sent from Rust, so CORS doesn't apply.
        const send = isDesktopApp() ? (await import("@tauri-apps/plugin-http")).fetch : fetch;
        const response = await send(url, { method, headers, body: options.body, cache: "no-store", credentials: "omit" });
        return { status: response.status, body: await response.text() };
    } catch (error) {
        throw new UserFacingError(t("Couldn't reach kDrive. Check your connection."), { cause: error });
    }
};

const isOk = (status: number) => status >= 200 && status < 300;

// --- Files ------------------------------------------------------------------

interface Connection extends KDriveFolder {
    token: string;
}

interface KDriveFile {
    id: number;
    name: string;
    type: string;
    etag?: string;
}

const connectionFor = (config: Pick<KDriveConfig, "folderUrl" | "token">): Connection =>
    ({ ...parseFolderUrl(config.folderUrl), token: config.token });

const requireConnection = (): Connection => {
    const config = readKDriveConfig();
    if (!config) throw new Error("kDrive not connected");
    return connectionFor(config);
};

/** Files are addressed by id, so each one is looked up by name in the folder first. */
const findFile = async (connection: Connection, name: string): Promise<KDriveFile | null> => {
    let cursor: string | null = null;
    do {
        const query = new URLSearchParams({ limit: "100", with: "etag" });
        if (cursor) query.set("cursor", cursor);
        const response = await kDriveRequest(
            connection.token, "GET", `/3/drive/${connection.driveId}/files/${connection.folderId}/files?${query}`
        );
        if (!isOk(response.status)) throw new KDriveHttpError(response.status);
        const page = JSON.parse(response.body) as { data: KDriveFile[]; cursor?: string | null; has_more?: boolean };
        const found = page.data.find((file) => file.name === name && file.type === "file");
        if (found) return found;
        cursor = page.has_more ? page.cursor ?? null : null;
    } while (cursor);
    return null;
};

/** The file's text, or null if it was deleted since it was looked up. */
const downloadFile = async (connection: Connection, file: KDriveFile): Promise<string | null> => {
    const response = await kDriveRequest(connection.token, "GET", `/2/drive/${connection.driveId}/files/${file.id}/download`);
    if (response.status === 404) return null;
    if (!isOk(response.status)) throw new KDriveHttpError(response.status);
    return response.body;
};

/** Replaces `existing`, or creates `name` in the folder. `ifMatch` makes a replace conditional. */
const uploadFile = async (
    connection: Connection,
    target: { existing: KDriveFile; ifMatch?: string } | { name: string; conflict: "error" | "version" },
    body: string
): Promise<void> => {
    const query = new URLSearchParams({ total_size: String(new TextEncoder().encode(body).length) });
    const headers: Record<string, string> = {};
    if ("existing" in target) {
        query.set("file_id", String(target.existing.id));
        // Bare, without quotes: the API refuses the standard quoted form.
        if (target.ifMatch) headers["If-Match"] = target.ifMatch;
    } else {
        query.set("directory_id", connection.folderId);
        query.set("file_name", target.name);
        query.set("conflict", target.conflict);
    }
    const response = await kDriveRequest(connection.token, "POST", `/3/drive/${connection.driveId}/upload?${query}`, { body, headers });
    // 412: changed since it was read. 409: another device created it first. 404 on a
    // replace: it was deleted in between. (404 on a create means the folder is gone.)
    if (response.status === 412 || response.status === 409 || (response.status === 404 && "existing" in target)) {
        throw new KDriveChangedError();
    }
    if (!isOk(response.status)) throw new KDriveHttpError(response.status);
};

/** Deletes `name` from the folder. One that isn't there is fine. */
const deleteFile = async (connection: Connection, name: string): Promise<void> => {
    const file = await findFile(connection, name);
    if (!file) return;
    const response = await kDriveRequest(connection.token, "DELETE", `/2/drive/${connection.driveId}/files/${file.id}`);
    if (!isOk(response.status) && response.status !== 404) throw new KDriveHttpError(response.status);
};

/**
 * Checks the folder and token before they're saved, and returns the folder's
 * name. Throws a user-facing message.
 */
export const probeKDrive = async (config: Pick<KDriveConfig, "folderUrl" | "token">): Promise<string> => {
    const { driveId, folderId, token } = connectionFor(config);
    const response = await kDriveRequest(token, "GET", `/3/drive/${driveId}/files/${folderId}?with=capabilities`);
    if (response.status === 401) throw new Error(t("kDrive didn't accept that token. Check it has the \"drive\" permission and belongs to this kDrive."));
    if (response.status === 403) throw new Error(t("That token isn't allowed to use this folder."));
    if (response.status === 404) throw new Error(t("Couldn't find that folder in your kDrive."));
    if (!isOk(response.status)) throw new Error(t("kDrive answered with an error ({{status}}).", { status: response.status }));
    const { data } = JSON.parse(response.body) as { data: KDriveFile & { capabilities?: { can_upload?: boolean } } };
    if (data.type !== "dir") throw new Error(t("That address is a file. Open a folder in kDrive and copy its address."));
    if (data.capabilities?.can_upload === false) throw new Error(t("You can't add files to that folder. Choose another one."));
    return data.name;
};

export const checkKDriveMasterKey = async (): Promise<{ exists: boolean; payload: string | null }> => {
    const connection = requireConnection();
    const file = await findFile(connection, ENCRYPTED_KEY_FILE_NAME);
    const text = file && await downloadFile(connection, file);
    if (!text) return { exists: false, payload: null };
    const parsed = JSON.parse(text);
    const payload = typeof parsed === "string" ? parsed : JSON.stringify(parsed);
    return { exists: true, payload: normalizeCloudMasterKeyPayload(payload) };
};

/** The encryption password's key file as stored, or null when there is none. */
export const checkKDriveMasterKeyV2 = async (): Promise<string | null> => {
    const connection = requireConnection();
    const file = await findFile(connection, V2_KEY_FILE_NAME);
    return file && await downloadFile(connection, file);
};

interface RemoteNotes extends CloudNotes {
    /** The file as it was looked up, before its content was read. Null when there isn't one. */
    file: KDriveFile | null;
}

const downloadNotes = async (connection: Connection): Promise<RemoteNotes> => {
    const file = await findFile(connection, NOTES_FILE_NAME);
    const text = file && await downloadFile(connection, file);
    if (!file || text === null) return { data: emptySyncData(), readable: false, file: null };

    let result: unknown;
    let readable = false;
    if (text.startsWith('"') && text.endsWith('"')) {
        const decryptedText = await decryptData(JSON.parse(text));
        try {
            result = JSON.parse(decryptedText);
        } catch (parseError) {
            throw new Error("Cannot parse synced data. Your vault might be locked or the master key does not match.", { cause: parseError });
        }
    } else {
        result = JSON.parse(text);
        readable = true;
    }
    return { data: await parseSyncData(result), readable, file };
};

/**
 * Writes the notes file. With `basedOn`, only if it's still the version that was
 * read, or still absent. Without it, whatever is there is replaced.
 */
const uploadNotes = async (connection: Connection, data: SyncData, basedOn?: RemoteNotes): Promise<void> => {
    let fileContent = await serializeSyncData(data);
    const encrypted = await encryptData(fileContent);
    if (encrypted && encrypted !== fileContent) {
        // Wrapped in a JSON string, as on every other provider.
        fileContent = JSON.stringify(encrypted);
    }
    if (basedOn?.file) {
        await uploadFile(connection, { existing: basedOn.file, ifMatch: basedOn.file.etag }, fileContent);
    } else {
        await uploadFile(connection, { name: NOTES_FILE_NAME, conflict: basedOn ? "error" : "version" }, fileContent);
    }
};

// "version" replaces a file of that name (kDrive keeps the old one in its history).
const uploadMasterKey = (connection: Connection, payload: string): Promise<void> =>
    uploadFile(connection, { name: ENCRYPTED_KEY_FILE_NAME, conflict: "version" }, JSON.stringify(payload));

const writeMasterKeyV2 = async (connection: Connection, file: string | null): Promise<void> => {
    if (file === null) await deleteFile(connection, V2_KEY_FILE_NAME);
    else await uploadFile(connection, { name: V2_KEY_FILE_NAME, conflict: "version" }, file);
};

/**
 * Deletes the files the app writes (notes + both key files) and leaves the
 * folder. kDrive moves them to its trash. No-op when kDrive isn't connected.
 */
export const deleteRemoteData = async (): Promise<void> => {
    if (!readKDriveConfig()) return;
    const connection = requireConnection();
    for (const name of [NOTES_FILE_NAME, ENCRYPTED_KEY_FILE_NAME, V2_KEY_FILE_NAME]) await deleteFile(connection, name);
};

export const syncNotesWithKDrive = async (
    local: SyncData,
    { masterKeyPayload, masterKeyV2, forceResolution, lastSyncStartedAt }: SyncNotesOptions
): Promise<SyncMergeResult> => {
    const connection = requireConnection();

    if (forceResolution === "local") {
        if (local.notes.length === 0) {
            throw new Error("Refusing to overwrite cloud with an empty local set");
        }
        if (masterKeyPayload) await uploadMasterKey(connection, masterKeyPayload);
        if (masterKeyV2 !== undefined) await writeMasterKeyV2(connection, masterKeyV2);
        await uploadNotes(connection, local);
        return takeSide(local);
    }

    if (forceResolution === "cloud") {
        return takeSide((await downloadNotes(connection)).data);
    }

    let keyUploaded = false;
    for (let attempt = 1; ; attempt++) {
        let remote: RemoteNotes;
        try {
            remote = await downloadNotes(connection);
        } catch (e) {
            console.error("[kDrive Sync] Could not download/parse remote notes, aborting sync to prevent data loss", e);
            throw e;
        }

        const merged = mergeSyncData({ local, remote: remote.data, lastSyncStartedAt, now: Date.now(), logTag: "[kDrive Sync]" });

        if (!keyUploaded) {
            if (masterKeyPayload) await uploadMasterKey(connection, masterKeyPayload);
            if (masterKeyV2 !== undefined) await writeMasterKeyV2(connection, masterKeyV2);
            keyUploaded = true;
        }
        if (isCloudCopyCurrent(merged, remote)) {
            console.log("[kDrive Sync] Cloud already up to date, skipping upload");
            return { ...merged, remoteFormatVersion: remote.data.formatVersion };
        }
        try {
            await uploadNotes(connection, merged, remote);
            return { ...merged, remoteFormatVersion: remote.data.formatVersion };
        } catch (e) {
            if (e instanceof KDriveChangedError && attempt < MAX_SYNC_ATTEMPTS) {
                console.log("[kDrive Sync] Notes changed in kDrive during sync, merging again");
                continue;
            }
            throw e;
        }
    }
};

/** A message worth showing the user for errors the generic "sync failed" would hide. */
export const describeKDriveError = (error: unknown): string | null => {
    if (error instanceof KDriveChangedError) {
        return t("Another device kept changing your notes during sync. Try again in a moment.");
    }
    if (error instanceof KDriveHttpError) {
        if (error.status === 404) return t("Couldn't find the folder in your kDrive. Reconnect and choose another one.");
        if (error.status === 429) return t("kDrive is getting too many requests. Try again in a minute.");
        return null;
    }
    return error instanceof UserFacingError ? error.message : null;
};
