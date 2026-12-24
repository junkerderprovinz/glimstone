// What every Window shares, whatever it holds ("Windows" in the design
// language): a foot that always offers a way out, a stack in which Escape and
// Tab belong to the window in front, and where focus lands when one opens.

import type { ConfirmAsk } from "./confirmButton.ts";
import { dialogIsOpen, keepTabInside } from "./dialog.ts";
import { menuIsOpen } from "./menu.ts";
import { popoverIsOpen, portalTarget } from "./overlay.ts";

export type WindowSize = "small" | "normal" | "large" | "wide" | "full";

export interface WindowActionBase {
  /** For an action that cannot be undone: the first press asks on the button, as a ConfirmButton does, and the second runs it. */
  ask?: ConfirmAsk;
  /** The forward action, filled with the accent. Its presence makes the way out Cancel rather than Close. */
  primary?: boolean;
  /** This action already leaves the window, so no Cancel or Close is added. */
  wayOut?: boolean;
}

/**
 * Whether a foot's start line has anything to show. No value, `null`, `false`
 * and an empty string draw nothing, so they leave the foot without one.
 */
export function footStartShows(start: unknown): boolean {
  return start !== undefined && start !== null && start !== false && start !== "";
}

/**
 * The foot's buttons in order. A window whose foot has anything in it can be
 * left from there: without a way out among its actions it gets Cancel when
 * one of them goes forward and Close otherwise, before the others, so the
 * forward action stays last.
 */
export function windowFoot<A extends WindowActionBase>(
  actions: readonly A[],
  hasStart: boolean,
  wayOut: { cancel: A; close: A },
): A[] {
  if ((actions.length === 0 && !hasStart) || actions.some((a) => a.wayOut)) return [...actions];
  return [actions.some((a) => a.primary) ? wayOut.cancel : wayOut.close, ...actions];
}

/** What a foot action returns: `false` keeps the window open. */
export type WindowAnswer = void | false;

/**
 * Runs a foot action and leaves the window unless it answers false. One that
 * asks may return a promise, and the window waits for its answer.
 */
export function runWindowAction(action: { ask?: ConfirmAsk; onClick?: () => WindowAnswer | Promise<WindowAnswer> }, leave: () => void): void | Promise<void> {
  const settle = (answer: WindowAnswer) => {
    if (answer !== false) leave();
  };
  const answer = action.onClick?.();
  if (!(answer instanceof Promise)) return settle(answer);
  if (action.ask) return answer.then(settle);
  leave();
}

interface Stacked {
  card: () => HTMLElement | null;
  close: () => void;
}

const stack: Stacked[] = [];

// The elements this stack made inert, so closing a window gives back only what
// it took and leaves an app's own inert parts alone.
const madeInert = new Set<Element>();

// Everything beside the front window becomes inert: the page, and any window
// behind it. Tab could be kept inside by hand, but the pointer and a screen
// reader's own cursor could not.
function inertOutsideFront() {
  for (const el of madeInert) el.removeAttribute("inert");
  madeInert.clear();
  const card = stack[stack.length - 1]?.card();
  for (let el: Element | null = card ?? null; el && el !== document.body; el = el.parentElement) {
    for (const sibling of el.parentElement?.children ?? []) {
      if (sibling === el || sibling.hasAttribute("inert") || sibling.matches("[data-glim-announce], script, style")) continue;
      sibling.setAttribute("inert", "");
      madeInert.add(sibling);
    }
  }
}

// A field in the window can open a sheet over it, and a window opened from a sheet stands inside that one.
function underSheet(card: HTMLElement | null): boolean {
  const front = portalTarget();
  return front !== document.body && !front.contains(card);
}

// A key that an open menu, a popover or a Select inside the window already
// handled, or that belongs to a question over the window, is left alone, so Escape closes one thing at a time from the front.
function onKey(e: KeyboardEvent) {
  const top = stack[stack.length - 1];
  if (!top || e.defaultPrevented || dialogIsOpen() || underSheet(top.card())) return;
  if (e.key === "Escape") {
    if (menuIsOpen() || popoverIsOpen()) return;
    e.preventDefault();
    top.close();
  } else if (e.key === "Tab") keepTabInside(top.card(), e);
}

/**
 * Puts a window on the stack. Escape closes the one in front, Tab stays inside
 * it and everything beside it is inert. Returns the removal, to call however
 * the window closes.
 */
export function stackWindow(card: () => HTMLElement | null, close: () => void): () => void {
  const entry = { card, close };
  stack.push(entry);
  if (stack.length === 1) document.addEventListener("keydown", onKey);
  inertOutsideFront();
  return () => {
    const at = stack.indexOf(entry);
    if (at >= 0) stack.splice(at, 1);
    if (stack.length === 0) document.removeEventListener("keydown", onKey);
    inertOutsideFront();
  };
}

/** Whether a window is open, for a key handler of the app's that should leave the page alone. */
export function windowIsOpen(): boolean {
  return stack.length > 0;
}

const FIELD = 'input:not([type="file"]):not([type="hidden"]):not([disabled]):not([readonly]), textarea:not([disabled]):not([readonly])';

/**
 * Where focus goes as a window opens: its first field that takes typing, so
 * typing can start at once, or else the last button of its foot, the forward
 * action.
 */
export function windowFocusTarget(card: HTMLElement): HTMLElement | null {
  const foot = card.querySelectorAll<HTMLElement>(".glim-modal-foot button:not([disabled])");
  return card.querySelector<HTMLElement>(FIELD) ?? foot[foot.length - 1] ?? null;
}
