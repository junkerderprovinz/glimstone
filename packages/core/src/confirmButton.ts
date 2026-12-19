// A button for an action that cannot be undone, which asks by itself: the
// first press turns its words into the question, such as "Really delete?",
// and the second one does it. Nobody types a name to confirm.

import { en } from "./componentLocales/en.ts";
import { groupStage, type WidthStage } from "./controls.ts";

export interface ConfirmButtonText {
  delete: string;
  remove: string;
  overwrite: string;
  wipe: string;
  /** What a screen reader hears after the question while the button is armed. */
  armed: string;
}

/** The verbs a confirm button asks about out of the box. */
export type ConfirmVerb = "delete" | "remove" | "overwrite" | "wipe";

/** What a confirm window's own Confirm asks on its first press, for an action that cannot be undone. */
export interface ConfirmAsk {
  verb?: ConfirmVerb;
  question?: string;
  text?: ConfirmButtonText;
}

export const CONFIRM_BUTTON_TEXT: ConfirmButtonText = en.confirmButton;

/** How long an armed button waits for the second press, in ms. tokens.css draws the same time as --confirm-button-armed. */
export const CONFIRM_ARMED_MS = 4000;

/** What a press does: it arms a resting button and fires an armed one. */
export function confirmPress(armed: boolean): { armed: boolean; fire: boolean } {
  return armed ? { armed: false, fire: true } : { armed: true, fire: false };
}

/** The words of an armed button: the caller's own question, or the one for its verb. */
export function confirmLabel(text: ConfirmButtonText, verb: ConfirmVerb = "delete", question?: string): string {
  return question ?? text[verb];
}

/**
 * The width stage a confirm button holds: with words, the one its label and its
 * question share, so the question never moves the row. Shown as its glyph
 * alone, or fitting its own words, it holds none and grows to ask.
 */
export function confirmStage(label: string, asked: string, { compact = false, fit = false } = {}): WidthStage | undefined {
  return compact || fit ? undefined : groupStage([label, asked]);
}

/**
 * Disarms a confirm button when its time runs out, Escape is pressed on it,
 * or focus or a press goes elsewhere, and returns what stops the watch.
 * Escape goes no further, so a window around the button stays open.
 */
export function watchArmed(root: HTMLElement, disarm: () => void, ms = CONFIRM_ARMED_MS): () => void {
  const doc = root.ownerDocument;
  const timer = setTimeout(disarm, ms);
  const onKey = (e: Event) => {
    if ((e as KeyboardEvent).key !== "Escape") return;
    e.stopPropagation();
    disarm();
  };
  const onBlur = (e: Event) => {
    if (!root.contains((e as FocusEvent).relatedTarget as Node | null)) disarm();
  };
  const onPress = (e: Event) => {
    if (!root.contains(e.target as Node | null)) disarm();
  };
  root.addEventListener("keydown", onKey);
  root.addEventListener("focusout", onBlur);
  doc.addEventListener("pointerdown", onPress, true);
  return () => {
    clearTimeout(timer);
    root.removeEventListener("keydown", onKey);
    root.removeEventListener("focusout", onBlur);
    doc.removeEventListener("pointerdown", onPress, true);
  };
}
