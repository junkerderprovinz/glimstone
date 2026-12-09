// What a ListRow draws for a status that sets the row apart (design-language.md,
// "Lists"). The normal case passes no status and stays quiet.

import { TOAST_MARKS } from "./marks.ts";
import type { MenuEntry } from "./menu.ts";

/** A state the row is in: settled, a warning or a failure, running, or resting, such as paused or not run yet. */
export type ListRowTone = "ok" | "warn" | "fail" | "active" | "idle";

/** A row that differs from the rest: the state's tone and neutral words beside its mark, such as "Failed". */
export interface ListRowStatus {
  tone: ListRowTone;
  label: string;
  /** Why the row is in this state, such as a drive that is not connected, as an "(i)" beside the words. */
  tip?: string | null;
}

/**
 * The mark a status carries: the state's glyph for a warning or a failure, a
 * dot otherwise, which pulses while the row runs.
 */
export function listRowStatus(tone: ListRowTone): { mark: (typeof TOAST_MARKS)[keyof typeof TOAST_MARKS] | undefined; live?: true } {
  if (tone === "active") return { mark: undefined, live: true };
  return { mark: tone === "warn" || tone === "fail" ? TOAST_MARKS[tone] : undefined };
}

/** The one action a row keeps in view, such as Run, drawn as a quiet button. */
export interface ListRowAction<G> {
  label: string;
  /** The translation key behind `label`, which picks the glyph, or `null`. */
  labelKey: string | null;
  /** Wins over the glyph `labelKey` picks, and stands alone on a narrow window. */
  glyph?: G;
  disabled?: boolean;
  /** More about what the action does, or why it is greyed, in its bubble. */
  tip?: string;
  onClick: () => void;
}

/**
 * Every other action of a row, such as pause, edit and delete, behind the
 * More button before the action. `label` is that button's word, its tip and
 * its name, and the menu's name.
 */
export interface ListRowMenu<G> {
  label: string;
  items: MenuEntry<G>[];
}
