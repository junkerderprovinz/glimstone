import { createMemo, mergeProps, splitProps } from "solid-js";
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
  class?: string;
}

export function LanguagePicker(props: LanguagePickerProps) {
  const merged = mergeProps({ languages: LANGUAGES }, props);
  const [own, rest] = splitProps(merged, ["languages"]);
  const options = createMemo<SelectOption[]>(() => own.languages.map(({ flag, ...option }) => ({ ...option, glyph: flagGlyph(flag) })));
  return <Select data-glim="LanguagePicker" {...rest} options={options()} />;
}
