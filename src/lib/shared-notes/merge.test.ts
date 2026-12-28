// Copyright (c) 2026. Licensed under AGPLv3.
import { describe, expect, it } from "vitest";
import { mergeShared } from "./merge";
import type { SharedContent } from "./crypto";

const text = (content: string, title = "T"): SharedContent => ({ title, content, type: "text" });
const list = (...items: string[]): SharedContent => ({ title: "T", content: items.join("\n"), type: "list" });
/** Items written as "x milk" (ticked) or "milk". */
const items = (...names: string[]) => list(...names.map((n) => (n.startsWith("x ") ? `- [x] ${n.slice(2)}` : `- [ ] ${n}`)));
const merge = (base: SharedContent, mine: SharedContent, theirs: SharedContent) => mergeShared(base, mine, theirs).merged;

describe("mergeShared on checklists", () => {
    it("keeps ticks and additions made on both sides", () => {
        expect(merge(items("milk", "bread"), items("x milk", "bread", "eggs"), items("milk", "x bread", "tea")))
            .toEqual(items("x milk", "x bread", "tea", "eggs"));
    });

    it("keeps an item in place when one side ticks it and the other adds one after it", () => {
        expect(merge(items("milk"), items("x milk"), items("milk", "eggs"))).toEqual(items("x milk", "eggs"));
        expect(merge(items("milk"), items("milk 2L"), items("milk", "eggs"))).toEqual(items("milk 2L", "eggs"));
    });

    it("keeps a tick on an item the other side rewords", () => {
        expect(merge(items("pan"), items("pan integral"), items("x pan"))).toEqual(items("x pan integral"));
        expect(merge(items("pan"), items("x pan"), items("pan integral"))).toEqual(items("x pan integral"));
        expect(merge(items("pan"), items("pan integral"), items("x pan", "eggs"))).toEqual(items("x pan integral", "eggs"));
    });

    it("lets each side remove a different item", () => {
        expect(merge(items("a", "b", "c"), items("b", "c"), items("a", "b"))).toEqual(items("b"));
    });

    it("adds an item once when both sides added the same one", () => {
        expect(merge(items("a"), items("a", "eggs"), items("a", "eggs", "tea"))).toEqual(items("a", "eggs", "tea"));
    });

    it("keeps both wordings of an item changed on both sides", () => {
        expect(merge(items("a", "milk", "z"), items("a", "milk 1L", "z"), items("a", "milk 2L", "z")))
            .toEqual(items("a", "milk 2L", "milk 1L", "z"));
    });

    it("keeps an item one side edited and the other removed", () => {
        expect(merge(items("a", "milk"), items("a", "milk 1L"), items("a"))).toEqual(items("a", "milk 1L"));
        expect(merge(items("a", "milk"), items("a"), items("a", "milk 1L"))).toEqual(items("a", "milk 1L"));
    });

    it("keeps a new order along with an addition", () => {
        expect(merge(items("a", "b"), items("b", "a"), items("a", "b", "c"))).toEqual(items("b", "c", "a"));
    });
});

describe("mergeShared on text notes", () => {
    it("merges lines separated by line breaks or paragraphs", () => {
        expect(merge(text("<p>one<br>two</p><p>three</p>"), text("<p>ONE<br>two</p><p>three</p>"), text("<p>one<br>two</p><p>three</p><p>four</p>")))
            .toEqual(text("<p>ONE<br>two</p><p>three</p><p>four</p>"));
    });

    it("keeps both lines added at the end", () => {
        expect(merge(text("<p>a</p>"), text("<p>a<br>mine</p>"), text("<p>a<br>theirs</p>"))).toEqual(text("<p>a<br>theirs<br>mine</p>"));
    });

    it("keeps formatted lines and other elements whole", () => {
        const base = text("<p><strong>a<br>b</strong><br>c</p><ul><li><p>x</p></li></ul>");
        expect(merge(base, text(base.content.replace("c</p>", "C</p>")), text(base.content.replace("<p>x</p>", "<p>y</p>"))))
            .toEqual(text("<p><strong>a<br>b</strong><br>C</p><ul><li><p>y</p></li></ul>"));
    });

    it("never loses text it can't split into lines", () => {
        expect(merge(text("plain"), text("plain & mine"), text("plain theirs")).content).toBe("plain theirsplain & mine");
    });

    it("merges the title on its own", () => {
        expect(merge(text("<p>a</p>", "Old"), text("<p>a</p>", "New"), text("<p>b</p>", "Old"))).toEqual(text("<p>b</p>", "New"));
    });
});

describe("mergeShared when the note changed kind", () => {
    it("follows the side that changed it, if the other didn't touch the body", () => {
        expect(merge(text("<p>a</p>"), text("<p>a</p>"), items("a"))).toEqual(items("a"));
    });

    it("says so when the other side had edits that can't be merged in", () => {
        expect(mergeShared(text("<p>a</p>"), text("<p>a b</p>"), items("a"))).toEqual({ merged: items("a"), mineLeftOut: true });
    });

    it("merges when both sides made it a list", () => {
        expect(merge(text("<p>a</p>"), items("a", "b"), items("a", "c"))).toEqual(items("a", "c", "b"));
    });
});

describe("mergeShared on random edits", () => {
    // A small seeded generator, so a failure can be repeated.
    const randomFrom = (seed: number) => () => {
        seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
        return (seed >>> 8) / 2 ** 24;
    };

    it("keeps every line anyone wrote, and every tick on a line nobody removed", () => {
        for (let seed = 1; seed <= 3000; seed++) {
            const random = randomFrom(seed);
            const base = Array.from({ length: Math.floor(random() * 6) }, (_, i) => ({ text: `item${i}`, ticked: false }));
            const written: string[] = [];
            const removed = new Set<number>();
            const ticked = new Set<number>();
            const change = (who: string, canTick: boolean) => base.flatMap((item, i) => {
                const lines = [item];
                const dice = random();
                if (dice < 0.12) { removed.add(i); lines.pop(); }
                else if (dice < 0.3 && !canTick) { written.push(`${who}-new${i}`); lines[0] = { ...item, text: `${who}-new${i}` }; }
                else if (dice < 0.5 && canTick) { ticked.add(i); lines[0] = { ...item, ticked: true }; }
                if (random() < 0.2) { written.push(`${who}-add${i}`); lines.push({ text: `${who}-add${i}`, ticked: false }); }
                return lines;
            });
            const [ticker, writer] = [change("a", true), change("b", false)]
                .map((lines) => list(...lines.map((l) => `- [${l.ticked ? "x" : " "}] ${l.text}`)));
            const start = list(...base.map((l) => `- [ ] ${l.text}`));
            for (const merged of [merge(start, ticker, writer), merge(start, writer, ticker)]) {
                const lines = merged.content.split("\n");
                for (const text of written) {
                    expect(lines.filter((l) => l.slice(6) === text), `seed ${seed}: ${text}`).toHaveLength(1);
                }
                if (removed.size === 0 && !written.some((text) => text.includes("add"))) {
                    expect(lines.filter((l) => l.startsWith("- [x]")).length, `seed ${seed}`).toBe(ticked.size);
                }
            }
        }
    });
});
