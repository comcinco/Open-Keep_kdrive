// Copyright (c) 2026. Licensed under AGPLv3.

import { useState, useCallback, useEffect, useMemo } from "react";
import {
    checkKDriveMasterKey,
    checkKDriveMasterKeyV2,
    clearKDriveConfig,
    describeKDriveError,
    KDRIVE_CONFIG_EVENT,
    KDriveHttpError,
    probeKDrive,
    readKDriveConfig,
    saveKDriveConfig,
    syncNotesWithKDrive,
    type KDriveConfig,
} from "@/lib/kdrive";
import type { SyncResult } from "@/lib/note-storage";
import { runCloudSync, ForceResolution, clearKeepLocalPending } from "@/lib/cloud-sync-runner";
import { useCloudSyncState, useLastSynced } from "@/lib/cloud-sync-state";
import { showSuccess, showError } from "@/utils/toast";
import { t } from "@/i18n";

const LAST_SYNCED_KEY = "kdrive-last-synced";

/** What the connect form collects. */
export type KDriveConnectInput = Pick<KDriveConfig, "folderUrl" | "token">;

export const useKDrive = () => {
    const isSyncing = useCloudSyncState("kdrive");
    const [lastSynced, setLastSynced] = useLastSynced(LAST_SYNCED_KEY);
    const [config, setConfig] = useState<KDriveConfig | null>(readKDriveConfig);

    // Every component that mounts this hook follows connects and disconnects made elsewhere.
    useEffect(() => {
        const handleConfigUpdate = () => setConfig(readKDriveConfig());
        window.addEventListener(KDRIVE_CONFIG_EVENT, handleConfigUpdate);
        return () => window.removeEventListener(KDRIVE_CONFIG_EVENT, handleConfigUpdate);
    }, []);

    // Keeps the folder for the form; only the token goes.
    const disconnect = useCallback(() => {
        clearKDriveConfig();
        localStorage.removeItem(LAST_SYNCED_KEY);
        clearKeepLocalPending("kdrive");
        setLastSynced(null);
        showSuccess(t("Disconnected from kDrive."));
    }, [setLastSynced]);

    const doInternalSync = useCallback((forceResolution?: ForceResolution, cloudPayload?: string, providedPin?: string, silent: boolean = false): Promise<SyncResult> =>
        runCloudSync({
            provider: "kdrive",
            label: "kDrive",
            lastSyncedKey: LAST_SYNCED_KEY,
            successMessage: t("Notes synced with {{provider}}!", { provider: "kDrive" }),
            failureMessage: t("{{provider}} sync failed.", { provider: "kDrive" }),
            permissionMessage: t("kDrive didn't allow Open Keep to use that folder. Check your access to it, then sync again."),
            checkMasterKey: checkKDriveMasterKey,
            checkMasterKeyV2: checkKDriveMasterKeyV2,
            syncNotes: syncNotesWithKDrive,
            classifyError: (error) => {
                if (!(error instanceof KDriveHttpError)) return null;
                if (error.status === 401) return "auth";
                if (error.status === 403) return "permission";
                return null;
            },
            describeError: describeKDriveError,
            // An expired or deleted token won't start working on its own, so stop
            // auto-sync from retrying it: drop it and ask for a new one.
            onAuthError: () => {
                showError(t("kDrive rejected the saved token. Please reconnect."));
                clearKDriveConfig();
                localStorage.removeItem(LAST_SYNCED_KEY);
                setLastSynced(null);
                return { status: "error", message: "Auth required" };
            },
            onSynced: setLastSynced,
        }, { forceResolution, cloudPayload, providedPin, silent }), [setLastSynced]);

    /**
     * Checks the details against kDrive, saves them, and runs the first sync.
     * Returns the sync's result so the caller can show a conflict, or an error
     * (already shown as a toast) when the details didn't work.
     */
    const connect = useCallback(async (input: KDriveConnectInput): Promise<SyncResult> => {
        const candidate = { folderUrl: input.folderUrl.trim(), token: input.token.trim() };
        let folderName: string;
        try {
            folderName = await probeKDrive(candidate);
        } catch (error) {
            const message = (error as Error | undefined)?.message || t("Couldn't connect to kDrive.");
            showError(message);
            return { status: "error", message };
        }

        saveKDriveConfig({ ...candidate, folderName });
        showSuccess(t("Connected to kDrive!"));
        return doInternalSync();
    }, [doInternalSync]);

    const sync = useCallback(async (forceResolution?: ForceResolution, cloudPayload?: string, providedPin?: string, silent: boolean = false): Promise<SyncResult> => {
        if (!readKDriveConfig()) {
            showError(t("Please connect to kDrive first."));
            return { status: "error", message: "Not connected" };
        }
        return doInternalSync(forceResolution, cloudPayload, providedPin, silent);
    }, [doInternalSync]);

    // Memoised so the object's identity only changes with its contents;
    // Index.tsx lists it in effect deps.
    return useMemo(() => ({
        connect,
        sync,
        disconnect,
        isSyncing,
        lastSynced,
        isConnected: !!config,
        userEmail: config?.folderName ? t("Folder: {{name}}", { name: config.folderName }) : null,
    }), [connect, sync, disconnect, isSyncing, lastSynced, config]);
};
