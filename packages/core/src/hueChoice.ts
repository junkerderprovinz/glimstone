// The colour of an item somebody marks ("Hue choice" in design-language.md):
// none, one of the rainbow palette's eight, or one mixed in the colour picker
// the accent uses. A palette colour is stored by its name, so it follows the
// colour mode and a palette picked under Look; a mixed one as #rrggbb.

import { hueVars } from "./appearance.ts";
import type { ColorPickerPanelText } from "./colorPicker.ts";
import { en } from "./componentLocales/en.ts";
import { contrastOn } from "./contrast.ts";
import { inkCss } from "./oklab.ts";

/** The palette colours in the order of --rb-0 to --rb-7. */
export const HUE_NAMES = ["red", "orange", "sunflower", "green", "teal", "blue", "purple", "magenta"] as const;
export type HueName = (typeof HUE_NAMES)[number];

/** The row's choices: no colour first, then the palette. */
export const HUE_CHOICES: readonly ("" | HueName)[] = ["", ...HUE_NAMES];

export interface HueChoiceText extends Record<HueName, string> {
  none: string;
  own: string;
  ownHint: string;
  /** The words of the colour picker behind the own swatch. */
  picker?: Partial<ColorPickerPanelText>;
}

export const HUE_CHOICE_TEXT: HueChoiceText = { ...en.hueChoice, picker: en.colorPicker };

/** The palette place of a colour, or undefined for none and for a mixed one. */
export function huePlace(value: string | undefined): number | undefined {
  const at = HUE_NAMES.indexOf(value as HueName);
  return at < 0 ? undefined : at;
}

export function hueOwn(value: string | undefined): string | undefined {
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : undefined;
}

/**
 * The hue variables for an item's chosen colour, or undefined for none. A
 * mixed colour gets the same set as a palette place, so every hue rule works
 * with it. An item with a colour carries the class glim-hue-own, which shows
 * it with the rainbow look off too.
 */
export function hueStyle(value: string | undefined): Record<string, string> | undefined {
  const at = huePlace(value);
  if (at !== undefined) return hueVars(at);
  const hex = hueOwn(value);
  if (!hex) return undefined;
  return {
    "--item-hue": hex,
    "--item-hue-ink": contrastOn(hex),
    "--item-hue-soft": `color-mix(in srgb, ${hex} 22%, transparent)`,
    "--item-hue-wash": `color-mix(in srgb, ${hex} 16%, transparent)`,
    "--item-hue-badge": `color-mix(in srgb, ${hex} 50%, transparent)`,
    "--item-hue-glyph": inkCss(hex),
    "--item-hue-ring": "var(--item-hue-glyph)",
    "--item-hue-raised": hex,
  };
}

/** The choice an arrow key moves to from `at`, round the row; left and right follow the reading direction. */
export function hueChoiceStep(key: string, at: number, count: number, rtl: boolean): number | undefined {
  const by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[key];
  return by === undefined ? undefined : (at + by + count) % count;
}

/** What a choice is called, for its label and tooltip. */
export function hueName(value: string, text: HueChoiceText): string {
  const own = hueOwn(value);
  if (own) return `${text.own} ${own}`;
  return huePlace(value) === undefined ? text.none : text[value as HueName];
}
