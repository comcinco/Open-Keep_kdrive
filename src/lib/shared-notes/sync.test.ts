// Copyright (c) 2026. Licensed under AGPLv3.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Note } from "@/types/note";
import type { ShareInvite } from "./invite";
import type { SharedNoteLink } from "./store";

/** Two people's devices (own notes, own localStorage) and one relay, all in memory. */
class Device {
    notes = new Map<string, Note>();
    storage = new Map<string, string>();
}
let device = new Device();

interface Row { token: string; owner: string; rev: number; data: string; ended?: boolean }
const relay = new Map<string, Row>();
/** Runs once, just before the next write reaches the relay. */
let beforeWrite: (() => void) | null = null;

vi.mock("@/lib/note-storage", () => ({
    loadNotes: async () => [...device.notes.values()].map((note) => ({ ...note })),
    saveNote: async (note: Note) => { device.notes.set(note.id, { ...note }); return false; },
    deleteNote: async (id: string) => { device.notes.delete(id); },
}));
vi.mock("@/utils/toast", () => ({ showSuccess: vi.fn(), showError: vi.fn() }));

const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

const fakeFetch = async (input: string, init: RequestInit) => {
    const url = new URL(input);
    const id = url.pathname.split("/").pop()!;
    const headers = init.headers as Record<string, string>;
    const body = init.body ? JSON.parse(init.body as string) as { data: string; baseRev?: number } : null;
    if (init.method === "PUT") {
        const run = beforeWrite;
        beforeWrite = null;
        run?.();
    }
    const row = relay.get(id);
    if (init.method === "POST") {
        relay.set(id, { token: headers.Authorization, owner: headers["X-Owner-Token"], rev: 1, data: body!.data });
        return answer(201, { rev: 1 });
    }
    if (!row) return answer(404, { error: "not_found" });
    if (row.token !== headers.Authorization) return answer(403, { error: "bad_token" });
    if (row.ended) return answer(410, { error: "ended" });
    if (init.method === "DELETE") {
        row.ended = true;
        return answer(200, { ended: true });
    }
    if (init.method === "PUT") {
        if (body!.baseRev !== row.rev) return answer(409, { rev: row.rev, data: row.data });
        row.rev++;
        row.data = body!.data;
        return answer(200, { rev: row.rev });
    }
    return answer(200, Number(url.searchParams.get("since")) === row.rev ? { rev: row.rev } : { rev: row.rev, data: row.data });
};

vi.stubGlobal("window", new EventTarget());
vi.stubGlobal("localStorage", {
    getItem: (key: string) => device.storage.get(key) ?? null,
    setItem: (key: string, value: string) => { device.storage.set(key, value); },
    removeItem: (key: string) => { device.storage.delete(key); },
});
vi.stubGlobal("fetch", vi.fn(fakeFetch));

const { joinSharedNote, shareNote, stopSharing, syncSharedNotes } = await import("./sync");
const { findLink, readLinks, saveShareServer } = await import("./store");
const { setOpenEditor } = await import("./open-editor");
const { recordTombstone } = await import("@/lib/tombstones");
const { decryptShared } = await import("./crypto");

const note = (id: string, content: string, extra: Partial<Note> = {}): Note =>
    ({ id, title: "Shopping", content, type: "list", tags: [], isPinned: false, isArchived: false, createdAt: 1, updatedAt: 1, ...extra });
const as = async <T>(who: Device, action: () => Promise<T>): Promise<T> => {
    device = who;
    return action();
};
const sync = (who: Device) => as(who, () => syncSharedNotes({ checkLocal: true }));
const edit = (who: Device, content: string) => {
    const current = who.notes.get("n1")!;
    who.notes.set("n1", { ...current, content, updatedAt: current.updatedAt + 1 });
};
const contentOn = (who: Device) => who.notes.get("n1")?.content;

describe("shared notes sync", () => {
    let ana: Device;
    let ben: Device;
    let invite: ShareInvite;

    beforeEach(async () => {
        relay.clear();
        beforeWrite = null;
        ana = new Device();
        ben = new Device();
        ana.notes.set("n1", note("n1", "- [ ] milk", { tags: ["home"], isPinned: true, reminder: 5 }));
        ana.notes.set("secret", note("secret", "- [ ] private"));
        invite = await as(ana, async () => {
            saveShareServer({ server: "https://relay.test", accessCode: "" });
            return shareNote(ana.notes.get("n1")!);
        });
        await as(ben, () => joinSharedNote(invite));
    });

    it("gives the other person the text only, and nothing else of mine", () => {
        expect([...ben.notes.keys()]).toEqual(["n1"]);
        expect(ben.notes.get("n1")).toMatchObject({ title: "Shopping", content: "- [ ] milk", tags: [], isPinned: false });
        expect(ben.notes.get("n1")?.reminder).toBeUndefined();
        expect(ben.storage.get("open-keep-shared-notes")).not.toContain("ownerToken");
    });

    it("never sends the relay readable text or the key", () => {
        const calls = JSON.stringify(vi.mocked(fetch).mock.calls) + JSON.stringify([...relay.values()]);
        expect(calls).not.toContain("milk");
        expect(calls).not.toContain("Shopping");
        expect(calls).not.toContain(invite.key);
    });

    it("carries edits both ways and merges simultaneous ones", async () => {
        edit(ana, "- [x] milk");
        edit(ben, "- [ ] milk\n- [ ] eggs");
        await sync(ana);
        expect(await sync(ben)).toBe(true);
        await sync(ana);
        expect(contentOn(ana)).toBe("- [x] milk\n- [ ] eggs");
        expect(contentOn(ben)).toBe(contentOn(ana));
        expect(ana.notes.get("n1")).toMatchObject({ tags: ["home"], isPinned: true, reminder: 5 });
        const writes = relay.get(invite.shareId)!.rev;
        await sync(ana);
        await sync(ben);
        expect(relay.get(invite.shareId)!.rev).toBe(writes);
    });

    it("merges again when the other person writes first", async () => {
        edit(ben, "- [ ] milk\n- [ ] eggs");
        await sync(ben);
        const newer = { ...relay.get(invite.shareId)! };
        Object.assign(relay.get(invite.shareId)!, { rev: 1, data: findLinkOn(ana).base });
        edit(ana, "- [x] milk");
        beforeWrite = () => { Object.assign(relay.get(invite.shareId)!, newer); };
        await sync(ana);
        expect(contentOn(ana)).toBe("- [x] milk\n- [ ] eggs");
        const stored = await decryptShared(invite.shareId, invite.key, relay.get(invite.shareId)!.data);
        expect(stored.content).toBe("- [x] milk\n- [ ] eggs");
    });

    it("asks only the relay when nothing changed here", async () => {
        edit(ana, "- [ ] not noticed yet");
        expect(await as(ana, () => syncSharedNotes({ checkLocal: false }))).toBe(false);
        expect(relay.get(invite.shareId)!.rev).toBe(1);
    });

    it("leaves a note alone while it's being edited, and merges it afterwards", async () => {
        edit(ana, "- [x] milk");
        await sync(ana);
        const tryShow = vi.fn(() => false);
        const close = setOpenEditor({ noteId: "n1", tryShow });
        edit(ben, "- [ ] milk\n- [ ] eggs");
        await sync(ben);
        expect(contentOn(ben)).toBe("- [ ] milk\n- [ ] eggs");
        tryShow.mockReturnValue(true);
        await sync(ben);
        expect(tryShow).toHaveBeenLastCalledWith(expect.objectContaining({ content: "- [x] milk\n- [ ] eggs" }));
        expect(contentOn(ben)).toBe("- [x] milk\n- [ ] eggs");
        close();
    });

    it("stops for everyone when the owner stops, and everyone keeps the note", async () => {
        await as(ana, () => stopSharing(findLinkOn(ana)));
        await sync(ben);
        expect(device).toBe(ben);
        expect(readLinks()).toEqual([]);
        expect(contentOn(ben)).toBe("- [ ] milk");
        expect(contentOn(ana)).toBe("- [ ] milk");
    });

    it("lets someone leave without affecting the owner", async () => {
        await as(ben, () => stopSharing(findLinkOn(ben)));
        edit(ben, "- [ ] mine now");
        await sync(ben);
        await sync(ana);
        expect(contentOn(ana)).toBe("- [ ] milk");
        expect(relay.get(invite.shareId)!.ended).toBeUndefined();
    });

    it("pauses in the Bin, and stops once the note is deleted for good", async () => {
        ben.notes.set("n1", { ...ben.notes.get("n1")!, isDeleted: true });
        edit(ana, "- [x] milk");
        await sync(ana);
        await sync(ben);
        expect(contentOn(ben)).toBe("- [ ] milk");
        ben.notes.delete("n1");
        await sync(ben);
        expect(readLinks()).toHaveLength(1);
        await as(ben, async () => recordTombstone("n1"));
        await sync(ben);
        expect(readLinks()).toEqual([]);
        await sync(ana);
        expect(contentOn(ana)).toBe("- [x] milk");
    });

    it("never sends or loses a different note already here under the same id", async () => {
        const cleo = new Device();
        cleo.notes.set("n1", note("n1", "- [ ] cleo's own"));
        await as(cleo, () => joinSharedNote(invite));
        await sync(cleo);
        expect(contentOn(cleo)).toBe("- [ ] milk");
        expect([...cleo.notes.values()].map((n) => n.content)).toContain("- [ ] cleo's own");
        expect(relay.get(invite.shareId)!.rev).toBe(1);
    });

    it("refuses an invitation with the wrong key", async () => {
        const wrong = { ...invite, key: "A".repeat(43) };
        await expect(as(new Device(), () => joinSharedNote(wrong))).rejects.toThrow("bad_token");
    });

    const findLinkOn = (who: Device): SharedNoteLink => {
        device = who;
        return findLink("n1")!;
    };
});
