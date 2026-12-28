// Copyright (c) 2026. Licensed under AGPLv3.
import React, { useState } from "react";
import { Languages } from "lucide-react";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getLanguageSetting, LANGUAGES, setLanguageSetting, t, type LanguageSetting } from "@/lib/i18n";
import { syncWidgetOptions } from "@/lib/widget-options";

/** Settings → Language. "System" follows the phone's or browser's language. */
const LanguageSettings: React.FC = () => {
  const [setting, setSetting] = useState<LanguageSetting>(getLanguageSetting);

  return (
    <div className="flex flex-col gap-2 mt-4">
      <Label className="flex items-center gap-2">
        <Languages className="h-4 w-4" /> {t("Language")}
      </Label>
      <ToggleGroup
        type="single"
        value={setting}
        onValueChange={(value: LanguageSetting) => {
          if (!value) return;
          setSetting(value);
          setLanguageSetting(value);
          syncWidgetOptions();
        }}
        className="justify-start"
        aria-label={t("Language")}
      >
        <ToggleGroupItem value="system">{t("System")}</ToggleGroupItem>
        {LANGUAGES.map(({ id, name }) => (
          <ToggleGroupItem key={id} value={id} lang={id}>
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};

export default LanguageSettings;
