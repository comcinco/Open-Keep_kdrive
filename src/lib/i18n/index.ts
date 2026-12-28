// Copyright (c) 2026. Licensed under AGPLv3.
//
// The app's languages. The English text is the key: t("Delete") returns the
// Spanish for "Delete", or "Delete" itself where a translation is missing, so a
// new string can never show up as a blank or a code.
//
// - t("Moved {count} notes", { count }) fills in the values.
// - tn(count, "{count} note", "{count} notes") picks singular or plural.
// - msg("Coral") marks a string kept in a constant; show it with t(value). Never
//   call t() at module level, or the text keeps the language the app started in.
// - <Trans> (components/Trans.tsx) is for sentences with a link or bold text inside.
//
// To add a language: add it to LANGUAGES, write its dictionary next to es.ts and
// list it in DICTIONARIES. i18n.test.ts fails while any string lacks a translation.

import { es } from "./es";

export type Language = "en" | "es";
/** "system" follows the phone's or browser's language. */
export type LanguageSetting = "system" | Language;

/** Each language under its own name, so it can be found whatever the app is set to. */
export const LANGUAGES: { id: Language; name: string }[] = [
  { id: "en", name: "English" },
  { id: "es", name: "Español" },
];

export type Dictionary = Record<string, string>;
const DICTIONARIES: Partial<Record<Language, Dictionary>> = { es };

export const LANGUAGE_KEY = "app-language";
export const LANGUAGE_CHANGED_EVENT = "open-keep-language-changed";

const isLanguage = (value: unknown): value is Language => LANGUAGES.some(({ id }) => id === value);

const systemLocales = (): readonly string[] =>
  typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language].filter(Boolean);

/** The first of the device's languages the app has, or English. */
export const languageForLocales = (locales: readonly string[]): Language => {
  for (const locale of locales) {
    const base = locale.toLowerCase().split("-")[0];
    if (isLanguage(base)) return base;
  }
  return "en";
};

export const getLanguageSetting = (): LanguageSetting => {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    return isLanguage(stored) ? stored : "system";
  } catch {
    return "system";
  }
};

const resolveLanguage = (setting: LanguageSetting): Language =>
  setting === "system" ? languageForLocales(systemLocales()) : setting;

let current: Language = resolveLanguage(getLanguageSetting());

const applyToDocument = () => {
  if (typeof document !== "undefined" && document.documentElement) document.documentElement.lang = current;
};
applyToDocument();

export const getLanguage = (): Language => current;

// The redraw below closes Settings, where the language was just changed: Index
// opens it again when it mounts. Kept until then rather than cleared on read,
// because StrictMode runs a state initialiser twice.
let reopenSettings = false;
export const takeReopenSettings = (): boolean => {
  if (reopenSettings) setTimeout(() => { reopenSettings = false; }, 0);
  return reopenSettings;
};

/** Saves the choice. App.tsx redraws the app when the language it shows changes. */
export const setLanguageSetting = (setting: LanguageSetting): void => {
  try {
    if (setting === "system") localStorage.removeItem(LANGUAGE_KEY);
    else localStorage.setItem(LANGUAGE_KEY, setting);
  } catch {
    // Best-effort: the choice still applies until the app closes.
  }
  const previous = current;
  current = resolveLanguage(setting);
  reopenSettings = current !== previous;
  applyToDocument();
  window.dispatchEvent(new Event(LANGUAGE_CHANGED_EVENT));
};

/** For useSyncExternalStore. */
export const subscribeLanguage = (onChange: () => void): (() => void) => {
  window.addEventListener(LANGUAGE_CHANGED_EVENT, onChange);
  return () => window.removeEventListener(LANGUAGE_CHANGED_EVENT, onChange);
};

/**
 * Locale for dates and numbers. The device's own when it matches the language
 * (es-MX, en-US), otherwise Spain's or Britain's.
 */
export const getLocale = (): string =>
  systemLocales().find((locale) => locale.toLowerCase().split("-")[0] === current) ??
  (current === "es" ? "es-ES" : "en-GB");

export type TextValues = Record<string, string | number>;

const fill = (text: string, values?: TextValues): string =>
  values ? text.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match)) : text;

/** `text` in the app's language. */
export const t = (text: string, values?: TextValues): string => {
  const dictionary = DICTIONARIES[current];
  return fill(dictionary?.[text] ?? text, values);
};

/** Singular or plural by `count`, which also fills {count}. */
export const tn = (count: number, one: string, other: string, values?: TextValues): string =>
  t(count === 1 ? one : other, { count, ...values });

/** Marks a string to translate without translating it yet. */
export const msg = (text: string): string => text;
