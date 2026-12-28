// Copyright (c) 2026. Licensed under AGPLv3.

/** Everything needed to open a shared note: where it is, which one, and its key. */
export interface ShareInvite {
    /** The relay's origin, e.g. https://open-keep-share.example.workers.dev */
    server: string;
    shareId: string;
    key: string;
}

const isLocalhost = (hostname: string) => hostname === "localhost" || hostname === "127.0.0.1";

/** A relay address as typed, tidied to its origin. Null when it isn't an https address. */
export const normalizeShareServer = (input: string): string | null => {
    const text = input.trim();
    if (!text) return null;
    try {
        const url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
        if (url.protocol !== "https:" && !(url.protocol === "http:" && isLocalhost(url.hostname))) return null;
        return url.origin;
    } catch {
        return null;
    }
};

/** The key goes after "#", which browsers never send to the server. */
export const buildInviteLink = ({ server, shareId, key }: ShareInvite): string => `${server}/i/${shareId}#${key}`;

/**
 * Reads an invitation: the web link itself, the openkeep://join address its page
 * opens, or either one inside a pasted message. Null when there is none.
 */
export const parseInvite = (input: string): ShareInvite | null => {
    const appLink = /openkeep:\/\/join\/?\?link=([^\s&]+)/i.exec(input);
    let text = input;
    if (appLink) {
        try {
            text = decodeURIComponent(appLink[1]);
        } catch {
            return null;
        }
    }
    const match = /(https?:\/\/[^\s/]+)\/i\/([\w-]{22})#([\w-]{43})(?![\w-])/.exec(text);
    const server = match && normalizeShareServer(match[1]);
    return server ? { server, shareId: match[2], key: match[3] } : null;
};
