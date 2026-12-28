// Copyright (c) 2026. Licensed under AGPLv3.
import React, { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";
import { Copy, Loader2, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ShareServerForm from "@/components/ShareServerForm";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { expectExternalActivity } from "@/lib/app-relock";
import { isDesktopApp } from "@/lib/platform";
import { buildInviteLink } from "@/lib/shared-notes/invite";
import { readShareServer, useSharedNoteLinks } from "@/lib/shared-notes/store";
import { describeShareError, shareNote, stopSharing } from "@/lib/shared-notes/sync";
import { copyWithTextarea } from "@/utils/note-plain-text";
import { showError, showSuccess } from "@/utils/toast";
import type { Note } from "@/types/note";
import { t } from "@/lib/i18n";

interface ShareNoteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** The note as it is in the editor now. */
  getNote: () => Note;
  noteId: string;
  hasImages: boolean;
}

const canShareLink = Capacitor.isNativePlatform()
  || (!isDesktopApp() && typeof navigator !== "undefined" && typeof navigator.share === "function");

/** The invitation as a QR code, for someone in the same room. Always dark on white, so cameras read it. */
const InviteQr: React.FC<{ link: string }> = ({ link }) => {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    void import("qrcode-generator").then(({ default: qrcode }) => {
      const qr = qrcode(0, "M");
      qr.addData(link);
      qr.make();
      if (isCurrent) setSrc(qr.createDataURL(6, 24));
    });
    return () => { isCurrent = false; };
  }, [link]);
  return (
    <div className="mx-auto h-56 w-56 overflow-hidden rounded-xl bg-white">
      {src && <img src={src} alt={t("QR code of the invitation")} className="h-full w-full [image-rendering:pixelated]" />}
    </div>
  );
};

/** Shares one note with other people, shows its invitation, and stops sharing it. */
const ShareNoteDialog: React.FC<ShareNoteDialogProps> = ({ isOpen, onClose, getNote, noteId, hasImages }) => {
  const shared = useSharedNoteLinks().find((link) => link.noteId === noteId);
  const [hasServer, setHasServer] = useState(() => readShareServer() !== null);
  const [isBusy, setIsBusy] = useState(false);
  const [isConfirmingStop, setIsConfirmingStop] = useState(false);
  const isOwner = !!shared?.ownerToken;
  const link = shared && buildInviteLink(shared);

  useBackToClose("share-note", isOpen, onClose);

  const run = async (action: () => Promise<unknown>) => {
    setIsBusy(true);
    try {
      await action();
    } catch (error) {
      console.error("Shared note action failed:", error instanceof Error ? error.message : "");
      showError(describeShareError(error));
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      if (!copyWithTextarea(link)) {
        showError(t("Couldn't copy the invitation"));
        return;
      }
    }
    showSuccess(t("Invitation copied"));
  };

  const handleSend = async () => {
    if (!link) return;
    const text = t("I'm sharing a note with you on Open Keep:");
    try {
      if (Capacitor.isNativePlatform()) {
        expectExternalActivity();
        await Share.share({ text: `${text} ${link}`, dialogTitle: t("Send invitation") });
      } else {
        await navigator.share({ text: `${text} ${link}` });
      }
    } catch {
      // Closing the share sheet without picking an app rejects too; the link can still be copied.
    }
  };

  const handleStop = () => run(async () => {
    if (!shared) return;
    await stopSharing(shared);
    setIsConfirmingStop(false);
    showSuccess(isOwner ? t("Stopped sharing the note") : t("You left the shared note"));
    onClose();
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { setIsConfirmingStop(false); onClose(); } }}>
      <DialogContent className="max-h-[85vh] w-[calc(100%-2rem)] overflow-y-auto rounded-dialog bg-surface-container-high text-text-primary sm:max-w-[400px]">
        <DialogHeader className="text-left">
          <DialogTitle>{shared ? t("Shared note") : t("Share with other people")}</DialogTitle>
          <DialogDescription>
            {shared
              ? t("Anyone with this invitation can read and change the note, so send it only to people you trust.")
              : hasServer
                ? t("You'll get an invitation to send. Whoever opens it gets this note, and changes made by any of you reach everyone. Your other notes stay private.")
                : t("Shared notes travel through a small server that can't read them. Add yours to start sharing.")}
          </DialogDescription>
        </DialogHeader>

        {link ? (
          <div className="flex flex-col gap-3">
            <InviteQr link={link} />
            {canShareLink && (
              <Button onClick={() => { void handleSend(); }}>
                <Share2 className="mr-2 h-4 w-4" />
                {t("Send invitation")}
              </Button>
            )}
            <Button variant={canShareLink ? "outline" : "default"} onClick={() => { void handleCopy(); }}>
              <Copy className="mr-2 h-4 w-4" />
              {t("Copy invitation")}
            </Button>
            {hasImages && <p className="text-xs text-muted-foreground">{t("Images aren't shared. They stay only in your copy.")}</p>}
            {isConfirmingStop ? (
              <div className="flex flex-col gap-2 rounded-md border p-3">
                <p className="text-sm">
                  {isOwner
                    ? t("The invitation will stop working for everyone. Each person keeps their copy, but it won't update any more.")
                    : t("You'll keep your copy, but it won't update any more. The others go on sharing the note.")}
                </p>
                <Button variant="destructive" disabled={isBusy} onClick={() => { void handleStop(); }}>
                  {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isOwner ? t("Stop sharing") : t("Leave shared note")}
                </Button>
                <Button variant="ghost" disabled={isBusy} onClick={() => setIsConfirmingStop(false)}>{t("Cancel")}</Button>
              </div>
            ) : (
              <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setIsConfirmingStop(true)}>
                {isOwner ? t("Stop sharing") : t("Leave shared note")}
              </Button>
            )}
          </div>
        ) : hasServer ? (
          <div className="flex flex-col gap-3">
            {hasImages && <p className="text-xs text-muted-foreground">{t("Images aren't shared. They stay only in your copy.")}</p>}
            <Button disabled={isBusy} onClick={() => { void run(() => shareNote(getNote())); }}>
              {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("Create invitation")}
            </Button>
          </div>
        ) : (
          <ShareServerForm onSaved={() => setHasServer(true)} />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ShareNoteDialog;
