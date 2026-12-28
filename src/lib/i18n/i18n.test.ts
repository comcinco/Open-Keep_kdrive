// Copyright (c) 2026. Licensed under AGPLv3.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";
import { es } from "./es";
import { getLanguage, languageForLocales, setLanguageSetting, t, tn } from ".";

const SRC = join(import.meta.dirname, "../..");

const sourceFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return sourceFiles(path);
        return /\.tsx?$/.test(entry.name) && !/\.test\.|\.d\.ts$/.test(entry.name) ? [path] : [];
    });

/** Every string the app passes to t(), tn(), msg() or <Trans text>. */
const usedTexts = (): Set<string> => {
    const texts = new Set<string>();
    const add = (node: ts.Node | undefined) => {
        if (node && ts.isStringLiteralLike(node)) texts.add(node.text);
    };
    for (const file of sourceFiles(SRC)) {
        const source = readFileSync(file, "utf8");
        if (!source.includes("lib/i18n") && !source.includes("<Trans")) continue;
        const visit = (node: ts.Node) => {
            if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
                const name = node.expression.text;
                if (name === "t" || name === "msg") add(node.arguments[0]);
                if (name === "tn") node.arguments.slice(1, 3).forEach(add);
            }
            if (ts.isJsxSelfClosingElement(node) && node.tagName.getText() === "Trans") {
                for (const attribute of node.attributes.properties) {
                    if (ts.isJsxAttribute(attribute) && attribute.name.getText() === "text") add(attribute.initializer);
                }
            }
            ts.forEachChild(node, visit);
        };
        const kind = file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
        visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind));
    }
    return texts;
};

const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}|<\/?\w+>/g) ?? [])].sort();

describe("Spanish dictionary", () => {
    const used = usedTexts();

    it("translates every string in the app", () => {
        expect(used.size).toBeGreaterThan(500);
        expect([...used].filter((text) => !es[text])).toEqual([]);
    });

    it("has no translations left over from removed strings", () => {
        expect(Object.keys(es).filter((text) => !used.has(text))).toEqual([]);
    });

    it("keeps every {value} and <tag>", () => {
        const broken = Object.entries(es).filter(
            ([english, spanish]) => placeholders(english).join() !== placeholders(spanish).join(),
        );
        expect(broken).toEqual([]);
    });
});

describe("language setting", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("takes the first device language the app has", () => {
        expect(languageForLocales(["es-ES", "en-GB"])).toBe("es");
        expect(languageForLocales(["ca-ES", "es-419", "en"])).toBe("es");
        expect(languageForLocales(["fr-FR"])).toBe("en");
        expect(languageForLocales([])).toBe("en");
    });

    it("switches language, fills in values and falls back to English", () => {
        vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn(), removeItem: vi.fn() });
        vi.stubGlobal("window", new EventTarget());

        setLanguageSetting("es");
        expect(getLanguage()).toBe("es");
        expect(t("Delete")).toBe("Eliminar");
        expect(tn(1, "{count} attempt left.", "{count} attempts left.")).toBe("Queda 1 intento.");
        expect(tn(2, "{count} attempt left.", "{count} attempts left.")).toBe("Quedan 2 intentos.");
        expect(t("Not a string the app has: {a}", { a: 1 })).toBe("Not a string the app has: 1");

        setLanguageSetting("en");
        expect(t("Delete")).toBe("Delete");
    });
});
