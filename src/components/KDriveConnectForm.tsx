// Copyright (c) 2026. Licensed under AGPLv3.
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { readKDriveFolderUrl } from "@/lib/kdrive";
import type { KDriveConnectInput } from "@/hooks/use-kdrive";
import { t } from "@/i18n";
import { Rich } from "@/i18n/react";

interface KDriveConnectFormProps {
  onConnect: (input: KDriveConnectInput) => Promise<void>;
  onCancel: () => void;
}

/** Folder address and API token for Infomaniak kDrive. */
const KDriveConnectForm: React.FC<KDriveConnectFormProps> = ({ onConnect, onCancel }) => {
  const [savedFolderUrl] = useState(readKDriveFolderUrl);
  const [folderUrl, setFolderUrl] = useState(savedFolderUrl);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onConnect({ folderUrl, token });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border rounded-md p-4 bg-muted/50">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="kdrive-folder">{t("Folder address")}</Label>
        <Input
          id="kdrive-folder"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          dir="ltr"
          placeholder="https://ksuite.infomaniak.com/…/drive/…/files/…"
          value={folderUrl}
          onChange={(e) => setFolderUrl(e.target.value)}
          autoFocus={!savedFolderUrl}
        />
        <p className="text-xs text-muted-foreground">
          {t("Open the folder in kDrive in your browser and copy the address. A shared link won't work, as kDrive doesn't let apps save through one. Open Keep keeps its files in this folder.")}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="kdrive-token">{t("API token")}</Label>
        <Input
          id="kdrive-token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          autoFocus={!!savedFolderUrl}
        />
        <p className="text-xs text-muted-foreground">
          <Rich
            text={t("Create one in your <link>Infomaniak account</link> with only the \"drive\" permission. It gives access to your whole kDrive, not just this folder, and it's stored on this device.")}
            tags={{
              link: (text) => (
                <a
                  href="https://manager.infomaniak.com/v3/ng/accounts/token/list"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand underline"
                >
                  {text}
                </a>
              ),
            }}
          />
        </p>
      </div>
      <div className="flex flex-col gap-2 mt-1">
        <Button type="submit" disabled={busy || !folderUrl.trim() || !token.trim()}>
          {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          {t("Connect")}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
          {t("Cancel")}
        </Button>
      </div>
    </form>
  );
};

export default KDriveConnectForm;
