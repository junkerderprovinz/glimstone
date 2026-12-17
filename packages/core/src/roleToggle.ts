// A role one instance fills for another, as a toggle on its card. Turning a
// role on starts the app's own setup, so the toggle only asks for it. Turning
// it off asks first, the way a confirm button does: the first press turns the
// line into "Really switch off?", the second one switches it off.

import { en } from "./componentLocales/en.ts";

/** A role that is off, on, or asked for and waiting for the other instance to allow it. */
export type RoleState = "on" | "off" | "waiting";

export interface RoleToggleText {
  /** The line of a role that is off. */
  off: string;
  /** The line of an armed role. */
  question: string;
  /** What a screen reader hears after the question while the role is armed. */
  armed: string;
}

export const ROLE_TOGGLE_TEXT: RoleToggleText = en.roleToggle;

/** What a press does: it asks to turn on a role that is off, arms one that is on or waiting, and turns off an armed one. */
export function rolePress(state: RoleState, armed: boolean): { armed: boolean; turnOn: boolean; turnOff: boolean } {
  if (armed) return { armed: false, turnOn: false, turnOff: true };
  if (state === "off") return { armed: false, turnOn: true, turnOff: false };
  return { armed: true, turnOn: false, turnOff: false };
}

/** The short line under the role's name: the question while armed, Off, or the app's own line, such as "for Kellerbox". */
export function roleLine(text: RoleToggleText, state: RoleState, armed: boolean, line = ""): string {
  if (armed) return text.question;
  return state === "off" ? text.off : line;
}
