// Copyright (c) 2026. Licensed under AGPLv3.
import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { ShareInvite } from "@/lib/shared-notes/invite";
import { describeShareError, joinSharedNote } from "@/lib/shared-notes/sync";
import { showError } from "@/utils/toast";
import type { Note } from "@/types/note";
import { t } from "@/lib/i18n";

interface JoinSharedNoteDialogProps {
  invite: ShareInvite;
  onClose: () => void;
  onJoined: (note: Note) => void;
}

/** Any app can open an invitation address, so nothing is fetched or added until the user says so here. */
const JoinSharedNoteDialog: React.FC<JoinSharedNoteDialogProps> = ({ invite, onClose, onJoined }) => {
  const [isBusy, setIsBusy] = useState(false);

  const handleJoin = async () => {
    setIsBusy(true);
    try {
      onJoined(await joinSharedNote(invite));
    } catch (error) {
      console.error("Joining a shared note failed:", error instanceof Error ? error.message : "");
      showError(describeShareError(error));
      setIsBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isBusy) onClose(); }}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-dialog bg-surface-container-high text-text-primary sm:max-w-[400px]">
        <DialogHeader className="text-left">
          <DialogTitle>{t("Add this shared note?")}</DialogTitle>
          <DialogDescription>
            {t("You've been invited to a note through {server}. It will appear with your notes, and changes made by any of you reach everyone who has it.", { server: new URL(invite.server).host })}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Button disabled={isBusy} onClick={() => { void handleJoin(); }}>
            {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("Add note")}
          </Button>
          <Button variant="ghost" disabled={isBusy} onClick={onClose}>{t("Cancel")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default JoinSharedNoteDialog;
