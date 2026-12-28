// Copyright (c) 2026. Licensed under AGPLv3.
import { CHECKBOX_REGEX, isChecklist } from "@/utils/markdown";
import type { SharedContent } from "./crypto";

/**
 * Three-way merge of a shared note: `base` is the last copy this device and the
 * relay agreed on, `mine` is the note here now, `theirs` is the relay's.
 *
 * Works line by line (checklist items, or a text note's paragraphs and line
 * breaks), so two people changing different lines both keep their change. When
 * both changed the same line, both versions are kept: a duplicate is easy to
 * delete, and lost text can't be got back.
 */
export interface MergeResult {
    merged: SharedContent;
    /**
     * One side turned the note into a list, or back into text, while the other
     * edited it: there are no lines to match up. `merged` is theirs, and the
     * caller should keep mine as a separate note.
     */
    mineLeftOut: boolean;
}

interface Line {
    /** What makes it the same line in two versions, whatever its tick or line break. */
    key: string;
    text: string;
}

const isList = (note: SharedContent): boolean => note.type === "list" || isChecklist(note.content);

export const isSameContent = (a: SharedContent, b: SharedContent): boolean =>
    a.title === b.title && a.content === b.content && isList(a) === isList(b);

export const mergeShared = (base: SharedContent, mine: SharedContent, theirs: SharedContent): MergeResult => {
    // With the title changed on both sides, mine is the later one to arrive.
    const title = mine.title === base.title ? theirs.title : mine.title;
    const bodyOf = (note: SharedContent, mineLeftOut = false): MergeResult =>
        ({ merged: { title: mineLeftOut ? theirs.title : title, content: note.content, type: note.type }, mineLeftOut });

    const isSameBody = (a: SharedContent, b: SharedContent) => a.content === b.content && isList(a) === isList(b);
    if (isSameBody(mine, theirs) || isSameBody(mine, base)) return bodyOf(theirs);
    if (isSameBody(theirs, base)) return bodyOf(mine);

    const list = isList(theirs);
    if (isList(mine) !== list) return bodyOf(theirs, true);
    const split = list ? splitList : splitHtml;
    const lines = mergeLines(
        isList(base) === list ? split(base.content) : [],
        split(mine.content),
        split(theirs.content),
        list ? mergeListLine : mergeTextLine
    );
    return bodyOf({ title, type: theirs.type, content: list ? lines.map((l) => l.text).join("\n") : joinHtml(lines) });
};

// --- Checklists ---------------------------------------------------------------

const splitList = (content: string): Line[] =>
    content === "" ? [] : content.split("\n").map((text) => ({ key: CHECKBOX_REGEX.exec(text)?.[3].trim() ?? text, text }));

/** The same item in all three: the tick and the indentation merge on their own. */
const mergeListLine = (base: Line, mine: Line, theirs: Line): Line => {
    const [b, m, th] = [base, mine, theirs].map((line) => CHECKBOX_REGEX.exec(line.text));
    if (!b || !m || !th) return mergeTextLine(base, mine, theirs);
    const pick = (i: number) => (m[i] === b[i] ? th[i] : m[i]);
    return { key: theirs.key, text: `${pick(1)}- [${pick(2)}] ${pick(3)}` };
};

const mergeTextLine = (base: Line, mine: Line, theirs: Line): Line => (mine.key === base.key ? theirs : mine);

// --- Text notes (the editor's HTML) ---------------------------------------------

const VOID_TAGS = new Set(["br", "hr", "img"]);

/** The top-level pieces of `html`, or null if it isn't a plain series of balanced elements. */
const topLevelBlocks = (html: string): string[] | null => {
    const blocks: string[] = [];
    const tag = /<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi;
    let depth = 0;
    let start = 0;
    for (let match = tag.exec(html); match; match = tag.exec(html)) {
        if (depth === 0 && match.index !== start) return null;
        if (!VOID_TAGS.has(match[2].toLowerCase())) depth += match[1] ? -1 : 1;
        if (depth < 0) return null;
        if (depth === 0) {
            blocks.push(html.slice(start, tag.lastIndex));
            start = tag.lastIndex;
        }
    }
    return depth === 0 && start === html.length ? blocks : null;
};

/**
 * Enter in the editor adds a <br> rather than a paragraph, so a line is a stretch
 * between <br>s, marked with how it starts ("<p>" or "<br>"). A <br> inside bold
 * text and the like doesn't split, and any other element is one line.
 */
const splitHtml = (html: string): Line[] => {
    if (html === "") return [];
    const whole = [{ key: html, text: html }];
    const blocks = topLevelBlocks(html);
    if (!blocks) return whole;
    const lines = blocks.flatMap((block): Line[] => {
        if (!block.startsWith("<p>")) return [{ key: block, text: block }];
        const parts: string[] = [""];
        let depth = 0;
        for (const piece of block.slice(3, -4).split(/(<[^>]+>)/)) {
            if (piece === "<br>" && depth === 0) {
                parts.push("");
                continue;
            }
            if (piece.startsWith("</")) depth--;
            else if (piece.startsWith("<") && !/^<(?:br|hr|img)\b/i.test(piece)) depth++;
            parts[parts.length - 1] += piece;
        }
        return parts.map((part, i) => ({ key: part, text: (i === 0 ? "<p>" : "<br>") + part }));
    });
    return joinHtml(lines) === html ? lines : whole;
};

const joinHtml = (lines: Line[]): string => {
    let html = "";
    let inParagraph = false;
    for (const { text } of lines) {
        const isBreak = text.startsWith("<br>");
        if (inParagraph && !isBreak) html += "</p>";
        html += isBreak && !inParagraph ? `<p>${text.slice(4)}` : text;
        inParagraph = isBreak || (text.startsWith("<p>") && !text.endsWith("</p>"));
    }
    return inParagraph ? `${html}</p>` : html;
};

// --- Lines ----------------------------------------------------------------------

type MergeLine = (base: Line, mine: Line, theirs: Line) => Line;

/** For each base line, the index of the same line in `other`, or -1 (longest common subsequence). */
const matchLines = (base: Line[], other: Line[]): number[] => {
    const matches = new Array<number>(base.length).fill(-1);
    let start = 0;
    while (start < base.length && start < other.length && base[start].key === other[start].key) matches[start] = start++;
    let baseEnd = base.length;
    let otherEnd = other.length;
    while (baseEnd > start && otherEnd > start && base[baseEnd - 1].key === other[otherEnd - 1].key) matches[--baseEnd] = --otherEnd;

    const width = otherEnd - start + 1;
    const lengths = new Uint16Array((baseEnd - start + 1) * width);
    const at = (i: number, j: number) => (i - start) * width + (j - start);
    for (let i = baseEnd - 1; i >= start; i--) {
        for (let j = otherEnd - 1; j >= start; j--) {
            lengths[at(i, j)] = base[i].key === other[j].key
                ? lengths[at(i + 1, j + 1)] + 1
                : Math.max(lengths[at(i + 1, j)], lengths[at(i, j + 1)]);
        }
    }
    for (let i = start, j = start; i < baseEnd && j < otherEnd;) {
        if (base[i].key === other[j].key) matches[i++] = j++;
        else if (lengths[at(i + 1, j)] >= lengths[at(i, j + 1)]) i++;
        else j++;
    }
    return matches;
};

const mergeLines = (base: Line[], mine: Line[], theirs: Line[], mergeLine: MergeLine): Line[] => {
    const inMine = matchLines(base, mine);
    const inTheirs = matchLines(base, theirs);
    const result: Line[] = [];
    let b = 0;
    let m = 0;
    let th = 0;
    for (let i = 0; i <= base.length; i++) {
        const isEnd = i === base.length;
        if (!isEnd && (inMine[i] < 0 || inTheirs[i] < 0)) continue;
        // What lies between two lines that all three have.
        const nextM = isEnd ? mine.length : inMine[i];
        const nextT = isEnd ? theirs.length : inTheirs[i];
        result.push(...mergeGap(base.slice(b, i), mine.slice(m, nextM), theirs.slice(th, nextT), mergeLine));
        if (isEnd) break;
        result.push(mergeLine(base[i], mine[nextM], theirs[nextT]));
        b = i + 1;
        m = nextM + 1;
        th = nextT + 1;
    }
    return result;
};

const isSameLines = (a: Line[], b: Line[]) => a.length === b.length && a.every((line, i) => line.text === b[i].text);

/**
 * Base lines that `side` reworded, by key. A rewording looks like one line gone
 * and another added, so they're paired in order, when there are as many of each.
 */
const findRewrites = (base: Line[], side: Line[]): Map<string, Line> => {
    const [baseKeys, sideKeys] = [base, side].map((lines) => new Set(lines.map((line) => line.key)));
    const gone = base.filter((line) => !sideKeys.has(line.key));
    const added = side.filter((line) => !baseKeys.has(line.key));
    return new Map(gone.length === added.length ? gone.map((line, i) => [line.key, added[i]]) : []);
};

const mergeGap = (base: Line[], mine: Line[], theirs: Line[], mergeLine: MergeLine): Line[] => {
    if (isSameLines(mine, base) || isSameLines(mine, theirs)) return theirs;
    if (isSameLines(theirs, base)) return mine;
    // Both changed here. Go through theirs, bringing in what I did to each line.
    const byKey = (lines: Line[]) => new Map(lines.map((line) => [line.key, line]));
    const [inBase, inMine] = [byKey(base), byKey(mine)];
    const inTheirs = byKey(theirs);
    const myRewrites = findRewrites(base, mine);
    const theirOriginals = new Map([...findRewrites(base, theirs)].map(([key, line]) => [line.key, inBase.get(key)!]));
    let added = mine.filter((line) => !inBase.has(line.key) && !inTheirs.has(line.key));
    /** My wording of a base line, taken out of `added` as it now has its place. */
    const takeRewrite = (original: Line): Line | undefined => {
        const rewrite = added.find((line) => line === myRewrites.get(original.key));
        added = added.filter((line) => line !== rewrite);
        return rewrite;
    };
    const result: Line[] = [];
    for (const line of theirs) {
        const original = inBase.get(line.key) ?? theirOriginals.get(line.key);
        const myLine = original && inMine.get(original.key);
        if (!original) {
            result.push(line);
        } else if (myLine) {
            result.push(mergeLine(original, myLine, line));
        } else {
            const rewrite = takeRewrite(original);
            const isRewrittenByThem = line.key !== original.key;
            if (isRewrittenByThem) result.push(line);
            if (rewrite) {
                // Reworded by both: both wordings stay.
                result.push(isRewrittenByThem ? rewrite : mergeLine(original, rewrite, line));
            } else if (!isRewrittenByThem) {
                // I removed it; what I wrote instead goes here.
                result.push(...added);
                added = [];
            }
        }
    }
    return [...result, ...added];
};
