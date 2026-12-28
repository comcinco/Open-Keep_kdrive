// Copyright (c) 2026. Licensed under AGPLv3.
import { getLanguageSetting } from "./language-setting";
import { setNativeWidgetOptions } from "./note-storage";
import { getColorTheme, isColorTheme, widgetColors } from "@/lib/color-themes";

/** Colours of the home-screen widgets. "system" follows the phone, not the app's theme. */
export type WidgetTheme = "system" | "light" | "dark";

const WIDGET_THEME_KEY = "widget-theme";

export const getWidgetTheme = (): WidgetTheme => {
  const stored = localStorage.getItem(WIDGET_THEME_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
};

/** The widgets' colour theme when they use whichever one the app has. */
export const WIDGET_COLOR_SAME_AS_APP = "app";

const WIDGET_COLOR_THEME_KEY = "widget-color-theme";

/** A colour theme id, or WIDGET_COLOR_SAME_AS_APP. */
export const getWidgetColorTheme = (): string => {
  const stored = localStorage.getItem(WIDGET_COLOR_THEME_KEY);
  return isColorTheme(stored) ? stored : WIDGET_COLOR_SAME_AS_APP;
};

/**
 * Sends the home-screen widgets what they can't read themselves: the Widget
 * theme and colours, the app's sort order and the Language setting, all kept in
 * localStorage. Called on start and whenever any of them changes; does nothing
 * where there are no widgets.
 */
export const syncWidgetOptions = (): void => {
  const colorTheme = getWidgetColorTheme();
  void setNativeWidgetOptions({
    theme: getWidgetTheme(),
    colors: widgetColors(colorTheme === WIDGET_COLOR_SAME_AS_APP ? getColorTheme() : colorTheme),
    sort: localStorage.getItem("sort-mode") === "alphabetical" ? "alphabetical" : "recent",
    language: getLanguageSetting(),
  });
};

export const setWidgetTheme = (theme: WidgetTheme): void => {
  localStorage.setItem(WIDGET_THEME_KEY, theme);
  syncWidgetOptions();
};

export const setWidgetColorTheme = (id: string): void => {
  localStorage.setItem(WIDGET_COLOR_THEME_KEY, id);
  syncWidgetOptions();
};
