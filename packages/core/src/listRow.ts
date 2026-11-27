// What a ListRow draws for a status that sets the row apart (design-language.md,
// "Lists"). The normal case passes no status and stays quiet.

import { TOAST_MARKS } from "./marks.ts";
import type { MenuEntry } from "./menu.ts";

export type ListRowTone = "ok" | "warn" | "fail";

/** A row that differs from the rest: the state's tone and neutral words beside its mark, such as "Failed". */
export interface ListRowStatus {
  tone: ListRowTone;
  label: string;
}

/** The mark a status carries: a dot for settled, the state's glyph for a warning or a failure. */
export function listRowStatus(tone: ListRowTone): { mark: (typeof TOAST_MARKS)[keyof typeof TOAST_MARKS] | undefined } {
  return { mark: tone === "ok" ? undefined : TOAST_MARKS[tone] };
}

/** The one action a row keeps in view, such as Run, drawn as a quiet button. */
export interface ListRowAction<G> {
  label: string;
  /** The translation key behind `label`, which picks the glyph, or `null`. */
  labelKey: string | null;
  /** Wins over the glyph `labelKey` picks, and stands alone on a narrow window. */
  glyph?: G;
  disabled?: boolean;
  onClick: () => void;
}

/**
 * Every other action of a row, such as pause, edit and delete, behind the
 * More button at the row's end. `label` is that button's word, its tip and
 * its name, and the menu's name.
 */
export interface ListRowMenu<G> {
  label: string;
  items: MenuEntry<G>[];
}
