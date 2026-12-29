// A button for an action that cannot be undone, which asks by itself: the
// first press turns its words into the question, such as "Really delete?",
// and the second one does it. Nobody types a name to confirm.

import { en } from "./componentLocales/en.ts";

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

/**
 * How a confirm button looks at rest: "neutral" or "subtle" like the buttons
 * around it, "accent" for the main button of a window, "ok" or "danger" where
 * it shows how its last run came out.
 */
export type ConfirmTone = "neutral" | "subtle" | "accent" | "ok" | "danger";

/** What a button that stands inside another part asks on its first press, for an action that cannot be undone. */
export interface ConfirmAsk {
  verb?: ConfirmVerb;
  question?: string;
  text?: ConfirmButtonText;
  /** Hears true when the button starts to ask and false once it rests again. */
  onArm?: (armed: boolean) => void;
}

export const CONFIRM_BUTTON_TEXT: ConfirmButtonText = en.confirmButton;

/** How long an armed button waits for the second press, in ms. tokens.css draws the same time as --confirm-button-armed. */
export const CONFIRM_ARMED_MS = 4000;

/**
 * What a press does: it arms a resting button and fires an armed one.
 * @deprecated pressConfirm() does it and keeps the question up while the action runs.
 */
export function confirmPress(armed: boolean): { armed: boolean; fire: boolean } {
  return armed ? { armed: false, fire: true } : { armed: true, fire: false };
}

/**
 * A confirm button rests, asks after the first press and runs after the
 * second. Once its action has returned it is done, and it rests when the
 * app's `busy` is off as well.
 */
export type ConfirmPhase = "rest" | "asking" | "running" | "done";

/**
 * Asks on the first press and runs the action on the second. The question
 * stays until a promise the action returns settles, so the button never shows
 * its resting words over work that goes on. With its wrapper as `root` the
 * question is never smaller than the button it stands in for, so a short one
 * moves nothing beside it.
 */
export function pressConfirm(phase: ConfirmPhase, action: () => unknown, set: (phase: ConfirmPhase) => void, root?: HTMLElement | null): void {
  if (phase === "rest") {
    const button = root?.querySelector<HTMLElement>(".glim-btn");
    if (button) {
      const { width, height } = getComputedStyle(button);
      button.style.setProperty("--confirm-rest-w", width);
      button.style.setProperty("--confirm-rest-h", height);
    }
    return set("asking");
  }
  if (phase !== "asking") return;
  const result = action();
  if (!(result instanceof Promise)) return set("done");
  set("running");
  void result.finally(() => set("done"));
}

/** The words of an armed button: the caller's own question, or the one for its verb. */
export function confirmLabel(text: ConfirmButtonText, verb: ConfirmVerb = "delete", question?: string): string {
  return question ?? text[verb];
}

/**
 * The accessible name an app gives the button, such as "Remove backup-1", which
 * says which row it acts on. While it asks, the question comes first.
 */
export function confirmName(armed: boolean, asked: string, name?: string): string | undefined {
  if (!name) return undefined;
  return armed ? `${asked} ${name}` : name;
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
