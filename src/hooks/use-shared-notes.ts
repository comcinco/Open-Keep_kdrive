// Copyright (c) 2026. Licensed under AGPLv3.
import { useCallback, useEffect, useRef } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { SHARED_SYNC_REQUESTED_EVENT, syncSharedNotes } from "@/lib/shared-notes/sync";
import { readLinks, useSharedNoteLinks } from "@/lib/shared-notes/store";

/** How soon an edit is sent, and how often the other person's are looked for while the app is on screen. */
const EDIT_DELAY_MS = 2_000;
const POLL_MS = 20_000;

interface SharedNotesOptions {
  /** False until the notes have loaded. */
  isReady: boolean;
  settleWrites: () => Promise<unknown>;
  /** A note here changed because of someone else. */
  onChanged: () => void;
}

/** Runs shared-note sync: on launch and resume, after edits, and on a timer while visible. */
export const useSharedNotes = ({ isReady, settleWrites, onChanged }: SharedNotesOptions) => {
  const hasLinks = useSharedNoteLinks().length > 0;
  const isReadyRef = useRef(isReady);
  const callbacks = useRef({ settleWrites, onChanged });
  useEffect(() => {
    isReadyRef.current = isReady;
    callbacks.current = { settleWrites, onChanged };
  });

  const run = useCallback(async (checkLocal: boolean) => {
    if (!isReadyRef.current || readLinks().length === 0) return;
    try {
      const changed = await syncSharedNotes({ checkLocal, settleWrites: () => callbacks.current.settleWrites() });
      if (changed) callbacks.current.onChanged();
    } catch (error) {
      console.error("Shared notes sync failed", error instanceof Error ? error.message : "");
    }
  }, []);

  const syncNow = useCallback(() => run(true), [run]);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncSoon = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      void run(true);
    }, EDIT_DELAY_MS);
  }, [run]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  useEffect(() => {
    if (!isReady || !hasLinks) return;
    void run(true);
    const poll = setInterval(() => {
      if (document.visibilityState === "visible") void run(false);
    }, POLL_MS);
    // Fires in a browser tab too, when it's shown again.
    const resume = CapacitorApp.addListener("appStateChange", ({ isActive }) => { if (isActive) void run(true); });
    window.addEventListener(SHARED_SYNC_REQUESTED_EVENT, syncSoon);
    return () => {
      clearInterval(poll);
      void resume.then((listener) => listener.remove());
      window.removeEventListener(SHARED_SYNC_REQUESTED_EVENT, syncSoon);
    };
  }, [isReady, hasLinks, run, syncSoon]);

  return { syncNow, syncSoon };
};
