// Copyright (c) 2026. Licensed under AGPLv3.
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { normalizeShareServer } from "@/lib/shared-notes/invite";
import { probeRelay } from "@/lib/shared-notes/relay";
import { readLinks, readShareServer, saveShareServer } from "@/lib/shared-notes/store";
import { describeShareError } from "@/lib/shared-notes/sync";
import { showError, showSuccess } from "@/utils/toast";
import { t } from "@/i18n";

/** The relay new shared notes go through. Joining someone else's needs none of this. */
const ShareServerForm: React.FC<{ onSaved?: () => void }> = ({ onSaved }) => {
  const [saved] = useState(readShareServer);
  // Someone who was invited most likely shares through the same server.
  const [server, setServer] = useState(() => saved?.server ?? readLinks()[0]?.server ?? "");
  const [accessCode, setAccessCode] = useState(saved?.accessCode ?? "");
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const address = normalizeShareServer(server);
    if (!address) {
      showError(t("Enter the server's address. It starts with https://"));
      return;
    }
    setIsBusy(true);
    try {
      await probeRelay(address, accessCode);
      saveShareServer({ server: address, accessCode });
      setServer(address);
      showSuccess(t("Shared notes server saved"));
      onSaved?.();
    } catch (error) {
      showError(describeShareError(error));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <form onSubmit={(event) => { void handleSubmit(event); }} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="share-server">{t("Server address")}</Label>
        <Input
          id="share-server"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          dir="ltr"
          placeholder="https://open-keep-share.….workers.dev"
          value={server}
          onChange={(event) => setServer(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="share-code">{t("Access code")}</Label>
        <Input
          id="share-code"
          type="password"
          autoComplete="off"
          value={accessCode}
          onChange={(event) => setAccessCode(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          {t("Whoever set up the server chose it. Only sharing your own notes needs it, not opening an invitation.")}
        </p>
      </div>
      <Button type="submit" variant="outline" disabled={isBusy || !server.trim()}>
        {isBusy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
        {t("Save server")}
      </Button>
    </form>
  );
};

export default ShareServerForm;
