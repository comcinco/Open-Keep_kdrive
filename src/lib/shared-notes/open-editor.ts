// Copyright (c) 2026. Licensed under AGPLv3.
import type { SharedContent } from "./crypto";

/**
 * The note open in the editor, which holds its own copy of the text. Writing the
 * other person's changes to the database underneath it would be undone by the
 * editor's next save, so the sync asks here first.
 */
export interface OpenEditor {
    noteId: string;
    /** Shows this text and returns true, or returns false while the user is in the middle of an edit. */
    tryShow: (content: SharedContent) => boolean;
}

let current: OpenEditor | null = null;

export const getOpenEditor = (): OpenEditor | null => current;

/** Returns the function that takes it back. */
export const setOpenEditor = (editor: OpenEditor): (() => void) => {
    current = editor;
    return () => {
        if (current === editor) current = null;
    };
};
