// Copyright (c) 2026. Licensed under AGPLv3.
import React, { useState } from "react";
import { ArrowLeft, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SettingsRow } from "@/components/SettingsList";
import ShareServerForm from "@/components/ShareServerForm";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { parseInvite, type ShareInvite } from "@/lib/shared-notes/invite";
import { showError } from "@/utils/toast";
import { t } from "@/i18n";

/** Settings → Shared notes: open a pasted invitation, and choose the server for sharing. */
const SharedNotesSettings: React.FC<{ onInvite: (invite: ShareInvite) => void }> = ({ onInvite }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pasted, setPasted] = useState("");

  useBackToClose("shared-notes", isOpen, () => setIsOpen(false));

  const handleOpenInvite = (event: React.FormEvent) => {
    event.preventDefault();
    const invite = parseInvite(pasted);
    if (!invite) {
      showError(t("That isn't a complete invitation. Copy the whole link."));
      return;
    }
    setPasted("");
    setIsOpen(false);
    onInvite(invite);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <SettingsRow interactive icon={<Users />} title={t("Shared notes")} />
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="w-[calc(100%-2rem)] max-h-[85vh] overflow-y-auto rounded-dialog bg-surface-container-high text-text-primary sm:max-w-[425px]"
      >
        <DialogHeader className="flex flex-row items-center gap-2 space-y-0 text-start">
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="touch-target shrink-0 mt-0 h-8 w-8">
            <ArrowLeft className="h-5 w-5 text-secondary rtl:-scale-x-100" />
            <span className="sr-only">{t("Back")}</span>
          </Button>
          <DialogTitle>{t("Shared notes")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleOpenInvite} className="flex flex-col gap-1.5">
          <Label htmlFor="share-invite">{t("Open an invitation")}</Label>
          <div className="flex gap-2">
            <Input
              id="share-invite"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              dir="ltr"
              placeholder={t("Paste the link you were sent")}
              value={pasted}
              onChange={(event) => setPasted(event.target.value)}
            />
            <Button type="submit" disabled={!pasted.trim()}>{t("Open")}</Button>
          </div>
        </form>
        <div className="flex flex-col gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {t("To share your own notes, add your shared notes server. It passes them between people encrypted, and can't read them. Then open a note and choose \"Share with other people\".")}
          </p>
          <ShareServerForm />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SharedNotesSettings;
