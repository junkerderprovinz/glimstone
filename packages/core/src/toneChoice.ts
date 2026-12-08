// The ground tone row on an app's Look page ("Ground tone" in
// design-language.md): the accent first, which the stone follows unless told
// otherwise, the eight presets, and a swatch of one's own that opens the
// colour picker. The setting it holds is what applyTone() takes: a hex, or
// nothing to follow the accent.

import { ACCENTS } from "./appearance.ts";
import { en } from "./componentLocales/en.ts";
import { validHex } from "./contrast.ts";
import type { HueChoiceText, HueName } from "./hueChoice.ts";

export interface ToneChoiceText extends HueChoiceText {
  follow: string;
}

export const TONE_CHOICE_TEXT: ToneChoiceText = { ...en.hueChoice, ...en.toneChoice, picker: en.colorPicker };

const place = (value: string | undefined) => (value ? ACCENTS.findIndex((a) => a.hex.toLowerCase() === value.toLowerCase()) : -1);

export function toneOwn(value: string | undefined): string | undefined {
  return validHex(value) && place(value) < 0 ? value.toLowerCase() : undefined;
}

/** The row's choices: the empty string for the accent, then the presets. */
export function toneChoices(): string[] {
  return ["", ...ACCENTS.map((a) => a.hex)];
}

/** The place in toneChoices() of the choice in force, or -1 for an own tone. */
export function toneChecked(value: string | undefined): number {
  if (!value) return 0;
  const at = place(value);
  return at < 0 ? -1 : at + 1;
}

export function toneName(choice: string, text: ToneChoiceText): string {
  if (!choice) return text.follow;
  const at = place(choice);
  return at < 0 ? `${text.own} ${choice.toLowerCase()}` : text[ACCENTS[at]!.name.toLowerCase() as HueName];
}
