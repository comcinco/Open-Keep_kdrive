// Copyright (c) 2026. Licensed under AGPLv3.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLOR_THEMES, DEFAULT_COLOR_THEME, colorTokens, contrast, findColorTheme, widgetColors, type ColorMode } from "./color-themes";

const themes = COLOR_THEMES.filter((theme) => theme.id !== DEFAULT_COLOR_THEME);
const modes: ColorMode[] = ["light", "dark"];

// Text on what it's drawn on.
const TEXT_PAIRS = [
  ["foreground", "background"],
  ["foreground", "surface-container-high"],
  ["card-foreground", "card"],
  ["secondary-foreground", "card"],
  ["popover-foreground", "popover"],
  ["accent-foreground", "accent"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["header-foreground", "background"],
  ["brand-foreground", "brand"],
  ["brand", "background"],
  ["brand-strong", "background"],
  ["brand-strong", "surface-container-high"],
  ["foreground", "segment"],
  ["brand-container-foreground", "brand-container"],
  ["sidebar-accent-foreground", "sidebar-accent"],
  ["sidebar-primary", "sidebar-foreground"],
  ["inverse-on-surface", "inverse-surface"],
  ["inverse-primary", "inverse-surface"],
];

describe("colour themes", () => {
  it.each(themes.flatMap((theme) => modes.map((mode) => [theme.id, mode] as const)))(
    "%s has readable text in %s mode",
    (id, mode) => {
      const tokens = colorTokens(findColorTheme(id), mode);
      const unreadable = TEXT_PAIRS
        .map(([text, surface]) => [text, surface, contrast(tokens[text], tokens[surface])] as const)
        .filter(([, , ratio]) => ratio < 4.5);
      expect(unreadable).toEqual([]);
    },
  );

  it("only sets tokens that globals.css has", () => {
    const styles = readFileSync("src/globals.css", "utf8");
    const missing = Object.keys(colorTokens(themes[0], "dark")).filter((name) => !styles.includes(`--${name}:`));
    expect(missing).toEqual([]);
  });

  it("falls back to the default for an unknown theme", () => {
    expect(findColorTheme("gone").id).toBe(DEFAULT_COLOR_THEME);
    expect(widgetColors("gone")).toBe("");
  });

  it("sends the widgets both modes as hex colours", () => {
    const colors = JSON.parse(widgetColors("blue-orange"));
    for (const mode of modes) {
      expect(Object.keys(colors[mode])).toHaveLength(8);
      Object.values(colors[mode]).forEach((value) => expect(value).toMatch(/^#[0-9A-F]{6}$/));
    }
    expect(colors.light.background).not.toBe(colors.dark.background);
  });
});
