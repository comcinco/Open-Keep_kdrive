// Copyright (c) 2026. Licensed under AGPLv3.
import { describe, expect, it } from "vitest";
import { buildInviteLink, normalizeShareServer, parseInvite } from "./invite";

const invite = { server: "https://notes.example.workers.dev", shareId: "a".repeat(22), key: "k_-".repeat(14) + "k" };
const link = buildInviteLink(invite);

describe("parseInvite", () => {
    it("reads the link, the app address and a pasted message", () => {
        expect(parseInvite(link)).toEqual(invite);
        expect(parseInvite(`openkeep://join?link=${encodeURIComponent(link)}`)).toEqual(invite);
        expect(parseInvite(`Look at this note:\n${link} see you`)).toEqual(invite);
    });

    it("refuses anything else", () => {
        for (const text of ["", "hello", link.slice(0, -1), `${link}x`, link.split("#")[0], link.replace("https", "http"), "openkeep://join?link=%E0%A4%A"]) {
            expect(parseInvite(text)).toBeNull();
        }
    });
});

describe("normalizeShareServer", () => {
    it("tidies an address and insists on https", () => {
        expect(normalizeShareServer(" notes.example.com/v1/info ")).toBe("https://notes.example.com");
        expect(normalizeShareServer("http://localhost:8787/")).toBe("http://localhost:8787");
        expect(normalizeShareServer("http://notes.example.com")).toBeNull();
        expect(normalizeShareServer("")).toBeNull();
    });
});
