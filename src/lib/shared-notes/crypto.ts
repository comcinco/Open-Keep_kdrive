// Copyright (c) 2026. Licensed under AGPLv3.

/**
 * Encryption for shared notes. Each one has its own random 256-bit key, which
 * only travels inside the invitation link. The relay gets AES-256-GCM output and
 * an access token; both the encryption key and the token are derived from the
 * note's key, so neither can be worked out from the other. Nothing here uses the
 * user's PIN or master key: sharing a note must never expose the others.
 */

/** The part of a note that is shared. Labels, colour, pin, reminder and images stay personal. */
export interface SharedContent {
    title: string;
    content: string;
    type: "text" | "list";
}

export interface SharedPayload extends SharedContent {
    /** The note's id on the device that shared it, so its owner's other devices recognise it. */
    noteId: string;
}

export const toBase64Url = (bytes: Uint8Array): string => {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

export const fromBase64Url = (text: string): Uint8Array<ArrayBuffer> => {
    const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
};

const randomToken = (length: number): string => toBase64Url(crypto.getRandomValues(new Uint8Array(length)));

export const newShareId = (): string => randomToken(16);
export const newShareKey = (): string => randomToken(32);
export const newOwnerToken = (): string => randomToken(32);

const derive = async (shareKey: string, purpose: string): Promise<ArrayBuffer> => {
    const material = await crypto.subtle.importKey("raw", fromBase64Url(shareKey), "HKDF", false, ["deriveBits"]);
    return crypto.subtle.deriveBits(
        { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: new TextEncoder().encode(`open-keep-share/${purpose}`) },
        material,
        256
    );
};

const encryptionKey = async (shareKey: string): Promise<CryptoKey> =>
    crypto.subtle.importKey("raw", await derive(shareKey, "encrypt"), "AES-GCM", false, ["encrypt", "decrypt"]);

export const accessToken = async (shareKey: string): Promise<string> =>
    toBase64Url(new Uint8Array(await derive(shareKey, "access")));

export const encryptShared = async (shareId: string, shareKey: string, payload: SharedPayload): Promise<string> => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = new Uint8Array(await crypto.subtle.encrypt(
        // Bound to the share, so the relay can't pass one note's data off as another's.
        { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(shareId) },
        await encryptionKey(shareKey),
        new TextEncoder().encode(JSON.stringify({ v: 1, ...payload }))
    ));
    const joined = new Uint8Array(iv.length + encrypted.length);
    joined.set(iv);
    joined.set(encrypted, iv.length);
    return toBase64Url(joined);
};

/** Throws when the data is damaged, was made with another key, or isn't a shared note. */
export const decryptShared = async (shareId: string, shareKey: string, data: string): Promise<SharedPayload> => {
    const joined = fromBase64Url(data);
    const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: joined.slice(0, 12), additionalData: new TextEncoder().encode(shareId) },
        await encryptionKey(shareKey),
        joined.slice(12)
    );
    // Written by someone else's device: check every field.
    const value = JSON.parse(new TextDecoder().decode(decrypted)) as Record<string, unknown> | null;
    if (
        !value || typeof value.title !== "string" || typeof value.content !== "string" ||
        typeof value.noteId !== "string" || !/^[\w-]{1,64}$/.test(value.noteId)
    ) {
        throw new Error("Not a shared note");
    }
    return { noteId: value.noteId, title: value.title, content: value.content, type: value.type === "list" ? "list" : "text" };
};
