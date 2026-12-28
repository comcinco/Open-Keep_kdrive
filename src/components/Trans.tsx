// Copyright (c) 2026. Licensed under AGPLv3.
import React from "react";
import { t, type TextValues } from "@/lib/i18n";

interface TransProps {
  /** English text with tags around the parts `tags` draws, e.g. "Go to <link>Google Takeout</link>." */
  text: string;
  tags: Record<string, (children: string) => React.ReactNode>;
  values?: TextValues;
}

/**
 * A translated sentence with links or bold text inside, kept as one string
 * because the word order changes between languages.
 */
const Trans: React.FC<TransProps> = ({ text, tags, values }) => (
  <>
    {/* Split before filling in the values, so a "<" in one is never read as a tag. */}
    {t(text).split(/(<(\w+)>.*?<\/\2>)/g).map((part, i, parts) => {
      if (i % 3 === 2) return null; // the tag's name, captured by the split
      const fill = (piece: string) =>
        piece.replace(/\{(\w+)\}/g, (match, name: string) => (values && name in values ? String(values[name]) : match));
      if (i % 3 === 0) return fill(part);
      const name = parts[i + 1];
      const inner = fill(part.slice(name.length + 2, -(name.length + 3)));
      return <React.Fragment key={i}>{tags[name]?.(inner) ?? inner}</React.Fragment>;
    })}
  </>
);

export default Trans;
