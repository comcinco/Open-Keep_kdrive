// Copyright (c) 2026. Licensed under AGPLv3.
import { deleteNote, loadNotes, saveNote } from "@/lib/note-storage";
import { readTombstones } from "@/lib/tombstones";
import { showError, showSuccess } from "@/utils/toast";
import { safeRandomUUID } from "@/lib/utils";
import { t } from "@/i18n";
import { UserFacingError } from "@/lib/user-facing-error";
import type { Note } from "@/types/note";
import { decryptShared, encryptShared, newOwnerToken, newShareId, newShareKey, type SharedContent } from "./crypto";
import type { ShareInvite } from "./invite";
import { isSameContent, mergeShared } from "./merge";
import { getOpenEditor } from "./open-editor";
import { createOnRelay, endOnRelay, readFromRelay, RelayError, writeToRelay, type RelayCopy } from "./relay";
import { findLink, readLinks, readShareServer, removeLink, saveLink, type SharedNoteLink } from "./store";

/**
 * Keeps shared notes in step with the relay. Separate from cloud sync: each
 * shared note has its own key and its own revision, and changes from both sides
 * are merged (merge.ts) instead of the latest copy winning.
 *
 * Design: docs/plans/shared-notes.md.
 */

/** Asks Index to sync shared notes soon, e.g. after sharing one. */
export const SHARED_SYNC_REQUESTED_EVENT = "open-keep-shared-sync-requested";

/** How many times one note is merged again in one sync when others keep writing. */
const MAX_ATTEMPTS = 5;

const contentOf = (note: Note): SharedContent =>
    ({ title: note.title, content: note.content, type: note.type === "list" ? "list" : "text" });

const encryptFor = (link: Pick<SharedNoteLink, "shareId" | "key" | "originId">, content: SharedContent) =>
    encryptShared(link.shareId, link.key, { ...content, noteId: link.originId });

const findNote = async (noteId: string): Promise<Note | undefined> => (await loadNotes()).find((note) => note.id === noteId);

/** A message for any error from sharing, joining or stopping. */
export const describeShareError = (error: unknown): string => {
    if (error instanceof UserFacingError) return error.message;
    if (error instanceof RelayError) {
        if (error.code === "ended") return t("This note is no longer shared.");
        if (error.code === "not_found") return t("That shared note doesn't exist any more.");
        if (error.code === "bad_token") return t("That invitation isn't valid. Ask for it to be sent again.");
        if (error.code === "bad_access_code") return t("The server didn't accept that access code.");
        if (error.code === "too_large") return t("This note is too long to share.");
    }
    return t("Something went wrong with the shared note. Try again.");
};

// --- Sync -------------------------------------------------------------------

export interface SharedSyncOptions {
    /**
     * Compares every shared note with its last agreed copy, to find changes made
     * here. Without it, only the relay is asked for news, and the notes aren't
     * read from the database unless there is some.
     */
    checkLocal: boolean;
    /** Waits for edits still being written to the database. */
    settleWrites?: () => Promise<unknown>;
}

let running: Promise<boolean> | null = null;
let queued: { options: SharedSyncOptions; promise: Promise<boolean> } | null = null;

/** Resolves true if a note on this device changed. One at a time; calls made meanwhile share the next run. */
export const syncSharedNotes = (options: SharedSyncOptions): Promise<boolean> => {
    if (running) {
        if (queued) {
            queued.options.checkLocal ||= options.checkLocal;
            return queued.promise;
        }
        const next = { ...options };
        const promise = running.then(() => {
            queued = null;
            return start(next);
        });
        queued = { options: next, promise };
        return promise;
    }
    return start(options);
};

const start = (options: SharedSyncOptions): Promise<boolean> => {
    running = syncAll(options).finally(() => { running = null; });
    return running;
};

const syncAll = async ({ checkLocal, settleWrites }: SharedSyncOptions): Promise<boolean> => {
    const links = readLinks();
    if (links.length === 0) return false;

    // Asked at the same time, so one slow or dead relay doesn't hold up the rest for long.
    const news = await Promise.all(links.map((link) =>
        readFromRelay(link, link.rev).catch((error: unknown) => (error instanceof Error ? error : new Error(String(error))))
    ));
    const isNews = (answer: RelayCopy | Error, link: SharedNoteLink) =>
        answer instanceof Error ? answer instanceof RelayError : answer.rev !== link.rev;
    if (!checkLocal && !news.some((answer, i) => isNews(answer, links[i]))) return false;

    let changed = false;
    await settleWrites?.();
    const notes = new Map((await loadNotes()).map((note) => [note.id, note]));
    for (const [i, link] of links.entries()) {
        const answer = news[i];
        // Stopped or replaced while the relay was answering.
        if (findLink(link.noteId)?.shareId !== link.shareId) continue;
        const note = notes.get(link.noteId);
        if (!note) {
            // Deleted for good, here or on another of the user's devices. Merely missing
            // (a cloud sync replacing the database, say) isn't a reason to stop sharing.
            if (readTombstones().some((tombstone) => tombstone.id === link.noteId)) removeLink(link.noteId);
            continue;
        }
        try {
            if (answer instanceof Error) throw answer;
            // Paused in the Bin; restoring the note merges what was missed.
            if (note.isDeleted) continue;
            if (await syncOne(link, note, answer, settleWrites)) changed = true;
        } catch (error) {
            handleSyncError(error, link, note);
        }
    }
    if (changed) window.dispatchEvent(new Event("notes-updated"));
    return changed;
};

/** Merges one note with the relay's copy and sends the result. True if the note here changed. */
const syncOne = async (
    link: SharedNoteLink, note: Note, relayCopy: RelayCopy, settleWrites?: () => Promise<unknown>
): Promise<boolean> => {
    let changed = false;
    let base: SharedContent = await decryptShared(link.shareId, link.key, link.base);
    let copy = relayCopy;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        let mine = contentOf(note);
        if (copy.rev !== link.rev && copy.data !== undefined) {
            const theirs = await decryptShared(link.shareId, link.key, copy.data);
            // The note may have been edited while the relay was answering.
            await settleWrites?.();
            note = await findNote(link.noteId) ?? note;
            if (note.isDeleted) return changed;
            mine = contentOf(note);
            const { merged, mineLeftOut } = mergeShared(base, mine, theirs);
            if (!isSameContent(merged, mine)) {
                const editor = getOpenEditor();
                // Mid-edit: left for the sync that follows the edit, or closing the editor.
                if (editor?.noteId === link.noteId && !editor.tryShow(merged)) return changed;
                if (mineLeftOut) await keepCopy(note);
                note = { ...note, ...merged, updatedAt: Math.max(Date.now(), note.updatedAt + 1) };
                await saveNote(note, { skipLimits: true });
                changed = true;
            }
            // Only once the note is saved: if that fails, the same merge runs again next time.
            link = { ...link, rev: copy.rev, base: copy.data };
            if (!updateLink(link)) return changed;
            base = theirs;
            mine = merged;
        }
        if (isSameContent(mine, base)) return changed;

        const data = await encryptFor(link, mine);
        const result = await writeToRelay(link, link.rev, data);
        if ("rev" in result) {
            updateLink({ ...link, rev: result.rev, base: data });
            return changed;
        }
        copy = result.newer;
    }
    return changed;
};

/** False if sharing was stopped in the meantime, so a sync can't bring the link back. */
const updateLink = (link: SharedNoteLink): boolean => {
    if (findLink(link.noteId)?.shareId !== link.shareId) return false;
    saveLink(link);
    return true;
};

const keepCopy = async (note: Note): Promise<void> => {
    const { position, positionAt, reminder, recurrence, images, ...rest } = note;
    await saveNote({ ...rest, id: safeRandomUUID(), title: t("{{title}} (your version)", { title: note.title }).trim(), isPinned: false });
    showSuccess(t("A shared note was changed in a way that couldn't be combined with yours, so your version was kept as a separate note."));
};

const reportedTooLong = new Set<string>();

const handleSyncError = (error: unknown, link: SharedNoteLink, note: Note): void => {
    if (error instanceof RelayError && (error.code === "ended" || error.code === "not_found")) {
        removeLink(link.noteId);
        showSuccess(t("\"{{title}}\" is no longer shared. You keep your copy.", { title: note.title || t("Untitled") }));
        return;
    }
    if (error instanceof RelayError && error.code === "too_large" && !reportedTooLong.has(link.shareId)) {
        reportedTooLong.add(link.shareId);
        showError(t("\"{{title}}\" is too long to share, so your latest changes haven't been sent.", { title: note.title || t("Untitled") }));
        return;
    }
    // Usually no connection: the next sync tries again. Never log note text or keys.
    console.warn("Shared note sync failed", error instanceof Error ? error.message : "");
};

// --- Sharing, joining, stopping -------------------------------------------------

/** Starts sharing a note through the saved server. Returns its invitation. */
export const shareNote = async (note: Note): Promise<ShareInvite> => {
    const config = readShareServer();
    if (!config) throw new Error("No shared notes server");
    const existing = findLink(note.id);
    if (existing) return existing;
    const invite: ShareInvite = { server: config.server, shareId: newShareId(), key: newShareKey() };
    const ownerToken = newOwnerToken();
    const base = await encryptFor({ ...invite, originId: note.id }, contentOf(note));
    const { rev } = await createOnRelay(invite, ownerToken, config.accessCode, base);
    saveLink({ ...invite, noteId: note.id, originId: note.id, ownerToken, rev, base });
    return invite;
};

/** Adds someone else's shared note to this device. Returns the note, or the one already here. */
export const joinSharedNote = async (invite: ShareInvite): Promise<Note> => {
    const notes = await loadNotes();
    const joined = readLinks().find((link) => link.shareId === invite.shareId);
    const joinedNote = joined && notes.find((note) => note.id === joined.noteId);
    if (joinedNote && !joinedNote.isDeleted) return joinedNote;

    const { rev, data } = await readFromRelay(invite);
    if (data === undefined) throw new RelayError("unknown");
    let payload;
    try {
        payload = await decryptShared(invite.shareId, invite.key, data);
    } catch (error) {
        throw new UserFacingError(t("That invitation isn't valid. Ask for it to be sent again."), { cause: error });
    }
    const { noteId: originId, ...content } = payload;

    // This device can already have the note: it's the owner's other device, or it left
    // and is coming back. The shared text then takes over, and different text already
    // here is kept as a copy, never sent: whoever wrote the invitation chose this id.
    const linked = findLink(originId);
    const noteId = linked && linked.shareId !== invite.shareId ? safeRandomUUID() : originId;
    const existing = notes.find((note) => note.id === noteId);
    if (existing && !isSameContent(contentOf(existing), content)) await keepCopy(existing);
    const now = Date.now();
    const note: Note = {
        tags: [], isPinned: false, isArchived: false, createdAt: now,
        ...existing,
        ...content,
        id: noteId,
        isDeleted: false,
        deletedAt: undefined,
        updatedAt: Math.max(now, (existing?.updatedAt ?? 0) + 1),
    };
    await saveNote(note, { skipLimits: true });
    try {
        saveLink({ ...invite, noteId, originId, rev, base: data });
    } catch (error) {
        if (!existing) await deleteNote(noteId);
        throw error;
    }
    window.dispatchEvent(new Event("notes-updated"));
    return note;
};

/** The owner stops sharing for everyone; anyone else just leaves. Every device keeps its copy. */
export const stopSharing = async (link: SharedNoteLink): Promise<void> => {
    if (link.ownerToken) await endOnRelay(link, link.ownerToken);
    removeLink(link.noteId);
};
