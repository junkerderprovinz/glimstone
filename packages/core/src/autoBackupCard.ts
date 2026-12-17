// The automatic backups card without a framework ("The automatic backups
// card" in design-language.md): the schedule an app keeps copies of its
// settings on, the folder they go to, and the password that locks them where
// the app has no key of its own. The app stores the schedule and the password,
// so the card names no route.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import type { ConfirmButtonText } from "./confirmButton.ts";
import type { PasswordFieldText } from "./passwordField.ts";
import type { PillTone } from "./pill.ts";
import type { TimePickerText } from "./timePicker.ts";
import { timeAgo, withApp } from "./versionCards.ts";

export type AutoBackupCardText = ComponentWords["autoBackupCard"] & {
  passwordField: PasswordFieldText;
  timePicker: TimePickerText;
  confirmButton: ConfirmButtonText;
};

/** The schedule as the card edits it. An empty `folder` is the app's own backups folder. */
export interface AutoBackupSettings {
  on: boolean;
  everyDays: number;
  /** The time of day as "HH:MM", or nothing for an app that backs up on its own clock. */
  at?: string;
  keep: number;
  folder: string;
}

export const AUTO_BACKUP_DEFAULTS: AutoBackupSettings = { on: true, everyDays: 1, at: "03:00", keep: 7, folder: "" };

export function autoBackupCardText(w: ComponentWords): AutoBackupCardText {
  return { ...w.autoBackupCard, passwordField: w.passwordField, timePicker: w.timePicker, confirmButton: w.confirmButton };
}

export const AUTO_BACKUP_CARD_TEXT: AutoBackupCardText = autoBackupCardText(en);

/**
 * What the password row offers. While a password is set the save button reads
 * as a replacement, so nobody takes a new one for a second password beside it.
 */
export function backupPasswordRow(locked: boolean, typed: string, busy = false): { action: "save" | "replace"; canSave: boolean; canRemove: boolean } {
  return {
    action: locked ? "replace" : "save",
    canSave: typed !== "" && !busy,
    canRemove: locked && !busy,
  };
}

/**
 * The password row of an app that hands in no password call: the copies are
 * locked with the app's own key, or `sealed` is false and they are not locked
 * at all, which the row warns about.
 */
export function backupKeyRow(sealed: boolean, text: AutoBackupCardText, app: string): { value: string; hint: string; tone: PillTone | undefined } {
  return sealed
    ? { value: withApp(text.sealed, app), hint: withApp(text.sealedHint, app), tone: undefined }
    : { value: withApp(text.unlocked, app), hint: withApp(text.unlockedHint, app), tone: "warn" };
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

/**
 * The switch that takes the stored credentials into backups and exports. It
 * only turns on once the copies are locked, by the backup password or by the
 * app's own key, and says why while they are not.
 */
export function backupCredentialsRow(
  on: boolean,
  lock: { locked: boolean; passwordCall: boolean; sealed: boolean },
  text: AutoBackupCardText,
): { checked: boolean; refused: string | undefined } {
  const locked = lock.passwordCall ? lock.locked : lock.sealed;
  if (locked) return { checked: on, refused: undefined };
  return { checked: false, refused: lock.passwordCall ? text.credentialsWaiting : text.credentialsUnlocked };
}
