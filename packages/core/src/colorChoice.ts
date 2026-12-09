// A colour an app lets somebody change from its own default, such as a line
// of a graph ("Colour choice" in design-language.md): one swatch that opens
// the colour picker, and a way back to the default while another colour is in
// force. The setting holds a hex, or nothing while the default stands, so a
// later default reaches everybody who never changed it.

import type { ColorPickerPanelText } from "./colorPicker.ts";
import { en } from "./componentLocales/en.ts";
import { validHex } from "./contrast.ts";

export interface ColorChoiceText {
  /** The swatch's tooltip. */
  pick: string;
  /** The button that brings the default back. */
  reset: string;
  /** The words of the colour picker behind the swatch. */
  picker?: Partial<ColorPickerPanelText>;
}

export const COLOR_CHOICE_TEXT: ColorChoiceText = { ...en.colorChoice, picker: en.colorPicker };

/** The colour the swatch shows, and whether it differs from the default. */
export function colorChoiceShown(value: string | undefined, fallback: string): { color: string; changed: boolean } {
  const base = fallback.toLowerCase();
  const color = validHex(value) ? value.toLowerCase() : base;
  return { color, changed: color !== base };
}

/** What the setting stores for a colour taken in the picker: nothing for the default. */
export function colorChoiceTaken(hex: string, fallback: string): string | undefined {
  return hex.toLowerCase() === fallback.toLowerCase() ? undefined : hex.toLowerCase();
}
