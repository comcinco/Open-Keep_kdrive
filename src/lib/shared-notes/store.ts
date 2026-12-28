// Copyright (c) 2026. Licensed under AGPLv3.
import { useSyncExternalStore } from "react";
import type { ShareInvite } from "./invite";

/**
 * Which notes on this device are shared, and through which relay. On this device
 * only: cloud sync doesn't carry it, so another device of the same user joins
 * with the invitation link like anyone else.
 *
 * It holds the shared notes' keys, next to the cloud providers' sign-ins, and the
 * last agreed copy of each note only in encrypted form.
 */
export interface SharedNoteLink extends ShareInvite {
    /** The note on this device. */
    noteId: string;
    /** The id inside the shared data; differs from noteId only if that was taken here. */
    originId: string;
    /** Only on the device that shared the note: lets it stop sharing for everyone. */
    ownerToken?: string;
    /** The relay's revision this device last had, and that copy as the relay stores it. */
    rev: number;
    base: string;
}

export interface ShareServerConfig {
    server: string;
    accessCode: string;
}

const LINKS_KEY = "open-keep-shared-notes";
const SERVER_KEY = "open-keep-share-server";
const CHANGE_EVENT = "open-keep-shared-notes-changed";

const isLink = (value: unknown): value is SharedNoteLink => {
    const link = value as SharedNoteLink | null;
    return !!link && typeof link === "object" &&
        [link.noteId, link.originId, link.server, link.shareId, link.key, link.base].every((field) => typeof field === "string") &&
        typeof link.rev === "number";
};

const parseLinks = (raw: string | null): SharedNoteLink[] => {
    if (!raw) return [];
    try {
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.filter(isLink) : [];
    } catch {
        return [];
    }
};

export const readLinks = (): SharedNoteLink[] => parseLinks(localStorage.getItem(LINKS_KEY));

export const findLink = (noteId: string): SharedNoteLink | undefined => readLinks().find((link) => link.noteId === noteId);

const writeLinks = (links: SharedNoteLink[]): void => {
    localStorage.setItem(LINKS_KEY, JSON.stringify(links));
    window.dispatchEvent(new Event(CHANGE_EVENT));
};

/** Adds the link, or replaces the one for the same note. Throws if it can't be stored. */
export const saveLink = (link: SharedNoteLink): void =>
    writeLinks([...readLinks().filter((other) => other.noteId !== link.noteId), link]);

export const removeLink = (noteId: string): void => writeLinks(readLinks().filter((link) => link.noteId !== noteId));

export const readShareServer = (): ShareServerConfig | null => {
    try {
        const config = JSON.parse(localStorage.getItem(SERVER_KEY) ?? "null") as ShareServerConfig | null;
        return config && typeof config.server === "string" && typeof config.accessCode === "string" ? config : null;
    } catch {
        return null;
    }
};

export const saveShareServer = (config: ShareServerConfig | null): void => {
    if (config) localStorage.setItem(SERVER_KEY, JSON.stringify(config));
    else localStorage.removeItem(SERVER_KEY);
    window.dispatchEvent(new Event(CHANGE_EVENT));
};

/** For the "Forgot PIN" reset. The notes stay shared for everyone else. */
export const clearSharedNotes = (): void => {
    localStorage.removeItem(LINKS_KEY);
    saveShareServer(null);
};

const subscribe = (listener: () => void): (() => void) => {
    window.addEventListener(CHANGE_EVENT, listener);
    return () => window.removeEventListener(CHANGE_EVENT, listener);
};

let cached: { raw: string | null; links: SharedNoteLink[] } = { raw: null, links: [] };
const linksSnapshot = (): SharedNoteLink[] => {
    const raw = localStorage.getItem(LINKS_KEY);
    if (raw !== cached.raw) cached = { raw, links: parseLinks(raw) };
    return cached.links;
};

/** The shared notes, re-rendering when one is shared, joined or stopped. */
export const useSharedNoteLinks = (): SharedNoteLink[] => useSyncExternalStore(subscribe, linksSnapshot);
