// The words and the eyebrow of an instance card, for every framework and a
// phone app alike.

import { en } from "./componentLocales/en.ts";
import { contrastOn } from "./contrast.ts";

export interface InstanceCardText {
  /** The card's one button, which opens the instance's details. */
  open: string;
}

export const INSTANCE_CARD_TEXT: InstanceCardText = en.instanceCard;

/** The eyebrow of a card, the kind and the system it runs on, such as "Container · Unraid". Without a system only the kind is left. */
export function instanceEyebrow(kind?: string, system?: string): string {
  return [kind, system].filter(Boolean).join(" · ");
}

/** Whether a press on a card that opens as a whole is the card's own, and not one of a control inside it. */
export function pressesCard(target: EventTarget | null): boolean {
  return target instanceof Element && !target.closest("button, a, input, select, textarea, [tabindex]");
}

/** The mask that draws a logo at an address in the ink of the tile, since a logo on a tile has one colour, whatever colours its file has. */
export function logoMask(src: string): string {
  return `url(${JSON.stringify(src)})`;
}

/** The tile of an app that is not one of the house's, in its logo's colour with the ink that reads on it. The house's own apps leave the tile to the accent. */
export function brandTileVars(brand: string): Record<string, string> {
  return { "--instance-brand": brand, "--instance-brand-ink": contrastOn(brand) };
}
