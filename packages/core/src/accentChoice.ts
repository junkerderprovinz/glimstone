// The accent row on an app's Look page ("Accent" in design-language.md): the
// device's own colour where there is one, the eight presets as fixed examples,
// and a swatch of one's own that opens the colour picker. The setting it holds
// is what applyAccent() takes: a hex, SYSTEM_ACCENT, or nothing for the default.

import { ACCENTS, DEFAULT_ACCENT, SYSTEM_ACCENT } from "./appearance.ts";
import { en } from "./componentLocales/en.ts";
import { validHex } from "./contrast.ts";
import type { HueChoiceText, HueName } from "./hueChoice.ts";

export interface AccentChoiceText extends HueChoiceText {
  system: string;
}

export const ACCENT_CHOICE_TEXT: AccentChoiceText = { ...en.hueChoice, ...en.accentChoice, picker: en.colorPicker };

/** The preset a setting marks, or undefined for the system colour and an own one. An untouched setting marks the default. */
export function accentPlace(value: string | undefined): number | undefined {
  const hex = (value || DEFAULT_ACCENT).toLowerCase();
  const at = ACCENTS.findIndex((a) => a.hex.toLowerCase() === hex);
  return at < 0 ? undefined : at;
}

export function accentOwn(value: string | undefined): string | undefined {
  return validHex(value) && accentPlace(value) === undefined ? value.toLowerCase() : undefined;
}

/** The row's choices: the system word where the device gives a colour, then the presets. */
export function accentChoices(system: string | undefined): string[] {
  return [...(system ? [SYSTEM_ACCENT] : []), ...ACCENTS.map((a) => a.hex)];
}

/**
 * The place in accentChoices(system) of the choice in force, or -1 for an own
 * colour. The system word on a device without a colour paints the default, so
 * it checks Sunflower.
 */
export function accentChecked(value: string | undefined, system: string | undefined): number {
  if (value === SYSTEM_ACCENT) return 0;
  const at = accentPlace(value);
  return at === undefined ? -1 : at + (system ? 1 : 0);
}

export function accentName(choice: string, text: AccentChoiceText): string {
  if (choice === SYSTEM_ACCENT) return text.system;
  const at = accentPlace(choice);
  return at === undefined ? `${text.own} ${choice.toLowerCase()}` : text[ACCENTS[at]!.name.toLowerCase() as HueName];
}
