// The words and the eyebrow of an instance card, for every framework and a
// phone app alike.

import { en } from "./componentLocales/en.ts";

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
