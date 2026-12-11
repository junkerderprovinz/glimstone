import { useMemo } from "react";
import { REGION_TEXT, regionOptions, type RegionText } from "@glimstone/core";
import { flagGlyph } from "./flagGlyph.tsx";
import { Select, type SelectOption, type SelectWidth } from "./Select.tsx";

export type { RegionText } from "@glimstone/core";

// The region row of an app's Look page: the country whose dates and numbers
// the app writes. The automatic choice names the country it found, so the
// field says what is in force even before anyone picks. Each flag is its
// emoji until the app loads @glimstone/core/flags.css, which draws it.

export interface RegionPickerProps {
  /** A country code, or empty to follow the browser. */
  value: string;
  onChange: (region: string) => void;
  /** The app's own locale for its language, such as `en-GB`. The names, their order and the automatic choice follow it. */
  lang: string;
  /** The field's name outside a FieldRow, such as `text.label`. Inside one the row gives it. */
  label?: string;
  hideLabel?: boolean;
  /** `hug` keeps the trigger as wide as the country it shows, to match a LanguagePicker beside it. */
  width?: SelectWidth;
  text?: RegionText;
  /** The browser's language tags in place of navigator.languages, for a preview or a test. */
  wanted?: readonly string[];
  id?: string;
  listId?: string;
  disabled?: boolean;
  className?: string;
}

export function RegionPicker({ value, onChange, lang, text = REGION_TEXT, wanted, ...rest }: RegionPickerProps) {
  const tags = wanted?.join(",");
  const options = useMemo<SelectOption[]>(
    () =>
      regionOptions(lang, text.auto, wanted).map(({ flag, ...option }) => (flag ? { ...option, glyph: flagGlyph(flag) } : option)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, text.auto, tags],
  );
  return <Select data-glim="RegionPicker" {...rest} options={options} value={value} onChange={onChange} />;
}
