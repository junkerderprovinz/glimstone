import { useMemo } from "react";
import { LANGUAGES, type LanguageOption } from "@glimstone/core";
import { flagGlyph } from "./flagGlyph.tsx";
import { Select, type SelectOption, type SelectWidth } from "./Select.tsx";

export type { LanguageOption } from "@glimstone/core";

// The language row of an app's Look page, first on the tab. It shows the
// language in force and has no Automatic entry: the app resolves the
// browser's language before its first screen and passes the result.

export interface LanguagePickerProps {
  /** The language code in force. */
  value: string;
  onChange: (language: string) => void;
  /** The languages the app speaks, every one of GlimStone's when left out. */
  languages?: readonly LanguageOption[];
  /** The field's name outside a FieldRow. Inside one the row gives it. */
  label?: string;
  hideLabel?: boolean;
  /** `hug` keeps the trigger as wide as the language it shows. */
  width?: SelectWidth;
  id?: string;
  listId?: string;
  disabled?: boolean;
  className?: string;
}

export function LanguagePicker({ value, onChange, languages = LANGUAGES, ...rest }: LanguagePickerProps) {
  const options = useMemo<SelectOption[]>(() => languages.map(({ flag, ...option }) => ({ ...option, glyph: flagGlyph(flag) })), [languages]);
  return <Select data-glim="LanguagePicker" {...rest} options={options} value={value} onChange={onChange} />;
}
