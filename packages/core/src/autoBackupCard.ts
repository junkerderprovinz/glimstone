// The automatic backups card without a framework ("The automatic backups
// card" in design-language.md): the schedule an app keeps copies of its
// settings on, the folder they go to, and the password that locks them. The
// app stores the schedule and the password, so the card names no route.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import type { PasswordFieldText } from "./passwordField.ts";
import type { TimePickerText } from "./timePicker.ts";
import { timeAgo } from "./versionCards.ts";

export type AutoBackupCardText = ComponentWords["autoBackupCard"] & {
  passwordField: PasswordFieldText;
  timePicker: TimePickerText;
};

/** The schedule as the card edits it. An empty `folder` is the app's own backups folder. */
export interface AutoBackupSettings {
  on: boolean;
  everyDays: number;
  /** The time of day as "HH:MM". */
  at: string;
  keep: number;
  folder: string;
}

export const AUTO_BACKUP_DEFAULTS: AutoBackupSettings = { on: true, everyDays: 1, at: "03:00", keep: 7, folder: "" };

export function autoBackupCardText(w: ComponentWords): AutoBackupCardText {
  return { ...w.autoBackupCard, passwordField: w.passwordField, timePicker: w.timePicker };
}

export const AUTO_BACKUP_CARD_TEXT: AutoBackupCardText = autoBackupCardText(en);

/**
 * What the password row offers. A new password typed over a set one reads as
 * a replacement, so nobody takes it for a second password beside the first.
 */
export function backupPasswordRow(locked: boolean, typed: string, busy = false): { action: "save" | "replace"; canSave: boolean; canRemove: boolean } {
  return {
    action: locked && typed !== "" ? "replace" : "save",
    canSave: typed !== "" && !busy,
    canRemove: locked && !busy,
  };
}

/** The latest backup as a time before now, or the words for none yet. */
export function latestBackup(at: Date | null | undefined, text: AutoBackupCardText, lang: string, now?: Date): string {
  return at ? timeAgo(at, lang, now) : text.none;
}

/** The keys behind the password row's buttons, which pick their glyphs (glyphFor). A replacement saves too. */
export interface AutoBackupCardLabelKeys {
  save: string;
  replace: string;
  remove: string;
}

export const AUTO_BACKUP_CARD_KEYS: AutoBackupCardLabelKeys = { save: "save", replace: "save", remove: "delete" };

/** A count typed into the days or the copies to keep, or null until it is a whole number from 1 to `max`. */
export function backupCount(raw: string, max: number): number | null {
  const n = Number(raw);
  return raw.trim() !== "" && Number.isInteger(n) && n >= 1 && n <= max ? n : null;
}
