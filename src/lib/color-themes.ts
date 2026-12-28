// Copyright (c) 2026. Licensed under AGPLv3.
import { msg, type Message } from "@/i18n";

/**
 * Colour themes for the app and the home-screen widgets, chosen on top of
 * light/dark. "default" is the palette written in globals.css; every other
 * theme is worked out here from two colours: one for the surfaces (page, cards,
 * text, lines) and one for the accents (buttons, switches, selected items).
 * With the same hue twice it's a single-colour theme, with two it's a
 * combination.
 *
 * The status colours, the note colours and the yellow pin stay as globals.css
 * has them in every theme.
 */

export type ColorMode = "light" | "dark";

export const DEFAULT_COLOR_THEME = "default";

interface Tone {
  hue: number;
  /** How colourful it is: 1 is as strong as the default theme, 0 is grey. */
  strength: number;
}

export interface ColorTheme {
  id: string;
  label: Message;
  surface: Tone;
  accent: Tone;
}

export const COLOR_THEMES: ColorTheme[] = [
  { id: DEFAULT_COLOR_THEME, label: msg("Original"), surface: { hue: 24, strength: 1 }, accent: { hue: 38, strength: 1 } },
  { id: "blue", label: msg("Blue"), surface: { hue: 212, strength: 1 }, accent: { hue: 214, strength: 0.95 } },
  { id: "green", label: msg("Green"), surface: { hue: 140, strength: 0.6 }, accent: { hue: 148, strength: 0.7 } },
  { id: "purple", label: msg("Purple"), surface: { hue: 265, strength: 0.9 }, accent: { hue: 266, strength: 0.75 } },
  { id: "pink", label: msg("Pink"), surface: { hue: 338, strength: 0.95 }, accent: { hue: 336, strength: 0.85 } },
  { id: "gray", label: msg("Gray"), surface: { hue: 220, strength: 0 }, accent: { hue: 220, strength: 0 } },
  { id: "blue-orange", label: msg("Blue and orange"), surface: { hue: 214, strength: 1 }, accent: { hue: 26, strength: 1 } },
  { id: "green-gold", label: msg("Green and gold"), surface: { hue: 145, strength: 0.6 }, accent: { hue: 45, strength: 1 } },
  { id: "purple-teal", label: msg("Purple and turquoise"), surface: { hue: 268, strength: 0.9 }, accent: { hue: 176, strength: 0.85 } },
  { id: "pink-blue", label: msg("Pink and blue"), surface: { hue: 340, strength: 0.95 }, accent: { hue: 214, strength: 0.95 } },
  { id: "teal-coral", label: msg("Turquoise and coral"), surface: { hue: 180, strength: 0.7 }, accent: { hue: 10, strength: 0.95 } },
  { id: "gray-red", label: msg("Gray and red"), surface: { hue: 220, strength: 0 }, accent: { hue: 354, strength: 0.85 } },
];

const THEME_BY_ID = new Map(COLOR_THEMES.map((theme) => [theme.id, theme]));

export const isColorTheme = (id: unknown): id is string =>
  typeof id === "string" && THEME_BY_ID.has(id);

/** The theme with that id, or the default for one this version doesn't know. */
export const findColorTheme = (id: string): ColorTheme => THEME_BY_ID.get(id) ?? COLOR_THEMES[0];

const COLOR_THEME_KEY = "color-theme";

export const getColorTheme = (): string => {
  try {
    const stored = localStorage.getItem(COLOR_THEME_KEY);
    return isColorTheme(stored) ? stored : DEFAULT_COLOR_THEME;
  } catch {
    return DEFAULT_COLOR_THEME;
  }
};

export const storeColorTheme = (id: string): void => {
  try {
    localStorage.setItem(COLOR_THEME_KEY, id);
  } catch {
    // Best-effort, like the light/dark choice.
  }
};

// ── Colour maths ────────────────────────────────────────────────────

type Hsl = [hue: number, saturation: number, lightness: number];

const hslToRgb = ([h, s, l]: Hsl): [number, number, number] => {
  const light = l / 100;
  const a = (s / 100) * Math.min(light, 1 - light);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
};

const luminance = (color: Hsl): number => {
  const [r, g, b] = hslToRgb(color).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio, 1 to 21. */
export const contrast = (a: Hsl, b: Hsl): number => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

/**
 * The colour, made darker (or lighter) until it reads on all of [against].
 * The same lightness is far brighter in yellow than in blue, so one fixed
 * lightness can't suit every hue.
 */
const readable = ([h, s, l]: Hsl, against: Hsl[], step: 1 | -1, ratio = 4.5): Hsl => {
  let lightness = l;
  while (lightness > 0 && lightness < 100 && against.some((other) => contrast([h, s, lightness], other) < ratio)) {
    lightness += step;
  }
  return [h, s, lightness];
};

const css = ([h, s, l]: Hsl): string => `${h} ${s}% ${l}%`;

const hex = (color: Hsl): string =>
  "#" + hslToRgb(color).map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

// ── Tokens ──────────────────────────────────────────────────────────

const toneOf = ({ hue, strength }: Tone) => (saturation: number, lightness: number): Hsl =>
  [hue, Math.min(100, Math.round(saturation * strength)), lightness];

const WHITE: Hsl = [0, 0, 100];

/** globals.css's colour tokens for one theme. Meant for every theme but the default. */
export const colorTokens = ({ surface, accent }: ColorTheme, mode: ColorMode): Record<string, Hsl> => {
  const s = toneOf(surface);
  const a = toneOf(accent);

  if (mode === "light") {
    const background = s(83, 93);
    const card = s(100, 98);
    const text = s(14, 11);
    const container = a(90, 82);
    const onContainer = a(70, 14);
    const segment = s(45, 86);
    const brand = readable(a(85, 45), [WHITE, background, card], -1);
    return {
      background, foreground: text, "text-primary": text,
      card, "card-foreground": s(15, 8),
      popover: card, "popover-foreground": s(15, 8),
      "note-editor-background": card, "note-editor-foreground": s(13, 9),
      muted: s(45, 89), "muted-foreground": readable(s(12, 42), [background, card, s(45, 89)], -1),
      accent: s(55, 88), "accent-foreground": s(20, 10),
      primary: s(8, 62), "primary-foreground": s(10, 12),
      secondary: s(8, 43), "secondary-foreground": s(10, 12),
      brand, "brand-foreground": WHITE,
      "brand-strong": readable(a(85, 32), [background, card, segment], -1), segment,
      "brand-container": container, "brand-container-foreground": onContainer,
      "header-foreground": s(10, 36),
      border: s(40, 85), input: s(22, 82), outline: s(12, 42), "outline-variant": s(22, 82),
      ring: brand, "switch-track": s(40, 87), "surface-container-high": card,
      "inverse-surface": s(15, 18), "inverse-on-surface": s(20, 95),
      "inverse-primary": readable(a(90, 65), [s(15, 18)], 1),
      "sidebar-background": card, "sidebar-foreground": a(85, 78),
      "sidebar-primary": s(10, 12), "sidebar-primary-foreground": s(10, 12),
      "sidebar-accent": a(80, 88), "sidebar-accent-foreground": onContainer,
      "sidebar-border": s(40, 85), "sidebar-ring": brand,
    };
  }

  const background = s(38, 12);
  const card = s(32, 8);
  const popover = s(26, 14);
  const raised = s(26, 16);
  const text = s(20, 90);
  const container = a(65, 30);
  const onContainer = a(80, 93);
  const brandText = a(70, 10);
  const brand = readable(a(85, 65), [brandText, background, raised], 1);
  return {
    background, foreground: text, "text-primary": text,
    card, "card-foreground": s(20, 95),
    popover, "popover-foreground": s(20, 95),
    "note-editor-background": s(32, 6), "note-editor-foreground": s(13, 9),
    muted: s(22, 18), "muted-foreground": readable(s(14, 66), [background, card, raised, s(22, 18)], 1),
    accent: s(14, 38), "accent-foreground": s(20, 95),
    primary: s(12, 33), "primary-foreground": s(12, 92),
    secondary: s(10, 62), "secondary-foreground": s(12, 92),
    brand, "brand-foreground": brandText,
    "brand-strong": brand, segment: s(20, 22),
    "brand-container": container, "brand-container-foreground": onContainer,
    "header-foreground": s(10, 89),
    border: s(22, 20), input: s(10, 60), outline: s(12, 63), "outline-variant": s(16, 31),
    ring: brand, "switch-track": s(22, 20), "surface-container-high": raised,
    "inverse-surface": s(20, 90), "inverse-on-surface": s(14, 15),
    "inverse-primary": readable(a(85, 45), [s(20, 90)], -1),
    "sidebar-background": s(32, 6), "sidebar-foreground": a(50, 30),
    "sidebar-primary": s(12, 92), "sidebar-primary-foreground": WHITE,
    "sidebar-accent": container, "sidebar-accent-foreground": onContainer,
    "sidebar-border": s(20, 17), "sidebar-ring": brand,
  };
};

const TOKEN_NAMES = Object.keys(colorTokens(COLOR_THEMES[0], "light"));

/** Puts a theme's colours over globals.css's, or takes them off again for the default. */
export const applyColorTheme = (id: string, mode: ColorMode, root: HTMLElement): void => {
  const theme = findColorTheme(id);
  if (theme.id === DEFAULT_COLOR_THEME) {
    TOKEN_NAMES.forEach((name) => root.style.removeProperty(`--${name}`));
    return;
  }
  Object.entries(colorTokens(theme, mode)).forEach(([name, color]) => root.style.setProperty(`--${name}`, css(color)));
};

/** The two colours that stand for a theme in Settings, as CSS colours. */
export const swatchColors = ({ surface, accent }: ColorTheme): [string, string] => {
  const sameHue = Math.abs(surface.hue - accent.hue) < 20 && surface.strength > 0 === accent.strength > 0;
  const color = (hsl: Hsl) => `hsl(${css(hsl)})`;
  return [
    color(toneOf(surface)(sameHue ? 75 : 60, sameHue ? 82 : 62)),
    color(toneOf(accent)(85, 52)),
  ];
};

// ── Widgets ─────────────────────────────────────────────────────────

const WIDGET_TOKENS = {
  background: "background",
  text: "foreground",
  textSecondary: "muted-foreground",
  icon: "secondary",
  outline: "outline-variant",
  card: "card",
  fab: "brand-container",
  fabIcon: "brand-container-foreground",
};

/**
 * A theme's colours for the home-screen widgets, as JSON: both modes, since a
 * widget can follow the phone's. Empty for the default, which the widgets have
 * built in. Read by WidgetPalette.kt and WidgetPalette.swift.
 */
export const widgetColors = (id: string): string => {
  const theme = findColorTheme(id);
  if (theme.id === DEFAULT_COLOR_THEME) return "";
  const forMode = (mode: ColorMode) => {
    const tokens = colorTokens(theme, mode);
    return Object.fromEntries(Object.entries(WIDGET_TOKENS).map(([key, token]) => [key, hex(tokens[token])]));
  };
  return JSON.stringify({ light: forMode("light"), dark: forMode("dark") });
};
