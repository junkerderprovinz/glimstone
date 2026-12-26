// The colour row of one line of a graph ("Line colour choice" in
// design-language.md): the line's own default first, drawn as a ring, the
// eight presets, and a swatch of one's own that opens the colour picker. It
// is the ground tone row with the line's default in the accent's place, so it
// shares that row's choices. The setting holds a hex, or nothing while the
// default stands, so a later default reaches everybody who never changed it.

import { ACCENTS } from "./appearance.ts";
import { en } from "./componentLocales/en.ts";
import type { HueChoiceText, HueName } from "./hueChoice.ts";

export { toneChecked as lineColorChecked, toneChoices as lineColorChoices, toneOwn as lineColorOwn } from "./toneChoice.ts";

export interface LineColorChoiceText extends HueChoiceText {
  default: string;
}

export const LINE_COLOR_CHOICE_TEXT: LineColorChoiceText = { ...en.hueChoice, ...en.lineColorChoice, picker: en.colorPicker };

export function lineColorName(choice: string, text: LineColorChoiceText): string {
  if (!choice) return text.default;
  const at = ACCENTS.findIndex((a) => a.hex.toLowerCase() === choice.toLowerCase());
  return at < 0 ? `${text.own} ${choice.toLowerCase()}` : text[ACCENTS[at]!.name.toLowerCase() as HueName];
}
