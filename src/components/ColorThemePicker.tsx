// Copyright (c) 2026. Licensed under AGPLv3.
import React from "react";
import { Check } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { COLOR_THEMES, findColorTheme, swatchColors } from "@/lib/color-themes";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ColorThemePickerProps {
  label: string;
  value: string;
  onChange: (id: string) => void;
  /** An extra first choice, drawn in the colours of the theme it stands for. */
  linked?: { id: string; label: string; themeId: string; icon: React.ReactNode };
}

/** A row of colour swatches, with the chosen one's name above it. */
const ColorThemePicker: React.FC<ColorThemePickerProps> = ({ label, value, onChange, linked }) => {
  const options = [
    ...(linked ? [{ id: linked.id, name: linked.label, theme: findColorTheme(linked.themeId), icon: linked.icon }] : []),
    ...COLOR_THEMES.map((theme) => ({ id: theme.id, name: t(theme.label), theme, icon: null })),
  ];
  const selected = options.find((option) => option.id === value);

  return (
    <div className="flex flex-col gap-1">
      <p className="text-body-md text-muted-foreground">
        {label}: <span className="text-foreground">{selected?.name}</span>
      </p>
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={(id: string) => {
          if (id) onChange(id);
        }}
        className="flex-wrap justify-start"
        aria-label={label}
      >
        {options.map(({ id, name, theme, icon }) => {
          const [surface, accent] = swatchColors(theme);
          return (
            <ToggleGroupItem
              key={id}
              value={id}
              aria-label={name}
              title={name}
              className="h-12 w-12 min-w-0 rounded-full p-0 data-[state=on]:bg-transparent"
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border border-outline",
                  id === value && "ring-[3px] ring-ring ring-offset-2 ring-offset-background sm:ring-offset-surface-container-high",
                )}
                style={{ background: `linear-gradient(135deg, ${surface} 50%, ${accent} 50%)` }}
              >
                {(icon || id === value) && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-card text-card-foreground">
                    {icon ?? <Check className="h-3.5 w-3.5" />}
                  </span>
                )}
              </span>
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </div>
  );
};

export default ColorThemePicker;
