// The automatic backups card without a framework ("The automatic backups
// card" in design-language.md): a status band with the switch and a bar of the
// copies kept, the schedule in three tiles, the folder, and a band that says
// what locks the copies. The app stores the schedule and the password, so the
// card names no route.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import type { ConfirmButtonText } from "./confirmButton.ts";
import { fill } from "./fortressText.ts";
import type { PasswordFieldText } from "./passwordField.ts";
import { timePickerText, type TimePickerText } from "./timePicker.ts";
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
  return { ...w.autoBackupCard, passwordField: w.passwordField, timePicker: timePickerText(w), confirmButton: w.confirmButton };
}

export const AUTO_BACKUP_CARD_TEXT: AutoBackupCardText = autoBackupCardText(en);

/** What the password buttons can do: set a password typed the same twice, or take the set one away. */
export function backupPasswordRow(locked: boolean, confirmed: boolean, busy = false): { canSave: boolean; canRemove: boolean } {
  return { canSave: confirmed && !busy, canRemove: locked && !busy };
}

/** How the copies are locked, which the protection band reads from. */
export interface CopiesLock {
  /** Whether a backup password is set. */
  locked: boolean;
  /** Whether the app hands in a password call at all. */
  passwordCall: boolean;
  /** Without a password call: whether the app locks the copies with its own key. */
  sealed: boolean;
}

/**
 * The protection band's heading and line. With a password the line says
 * whether the credentials go along, and `carry` is undefined for an app
 * without that switch. An app that leaves the copies unlocked gets the warning
 * tint.
 */
export function backupGuard(lock: CopiesLock, carry: boolean | undefined, text: AutoBackupCardText, app: string): { title: string; line: string | undefined; tone: "accent" | "warn" } {
  if (!lock.passwordCall) {
    return lock.sealed
      ? { title: withApp(text.sealed, app), line: withApp(text.sealedHint, app), tone: "accent" }
      : { title: withApp(text.unlocked, app), line: withApp(text.unlockedHint, app), tone: "warn" };
  }
  if (!lock.locked) return { title: text.open, line: carry === undefined ? undefined : text.openHint, tone: "accent" };
  return { title: text.guarded, line: carry === undefined ? undefined : carry ? text.carried : text.leftOut, tone: "accent" };
}

function copiesLocked(lock: CopiesLock): boolean {
  return lock.passwordCall ? lock.locked : lock.sealed;
}

/** The shackle of a protection band's padlock, shut or standing open. */
export function lockShackle(shut: boolean): string {
  return shut ? "M7 10V7a5 5 0 0 1 10 0v3" : "M7 10V6a5 5 0 0 1 9.6-2";
}

/** The shackle of the band's padlock, which stands open until something locks the copies. */
export function backupShackle(lock: CopiesLock): string {
  return lockShackle(copiesLocked(lock));
}

/**
 * When the next copy is due: `everyDays` after the newest at the set time, or
 * the next time the clock passes it when there is none yet or it is overdue.
 */
export function nextBackup(latest: Date | null | undefined, everyDays: number, at: string, now: Date = new Date()): Date {
  const [hour = 0, minute = 0] = at.split(":").map(Number);
  const next = new Date(latest ?? now);
  if (latest) next.setDate(next.getDate() + everyDays);
  next.setHours(hour, minute, 0, 0);
  while (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

/**
 * The quiet line in the status band: how long ago the newest copy was made
 * and, while the switch is on and the schedule has a time of day, when the
 * next one is due.
 */
export function backupStatusLine(value: AutoBackupSettings, latest: Date | null | undefined, text: AutoBackupCardText, lang: string, now: Date = new Date()): string {
  const last = latest ? fill(text.last, { when: timeAgo(latest, lang, now) }) : text.none;
  if (!value.on || value.at === undefined) return last;
  const next = nextBackup(latest, value.everyDays, value.at, now);
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(next) - day(now)) / 86_400_000);
  const when =
    days === 0
      ? fill(text.nextToday, { at: value.at })
      : days === 1
        ? fill(text.nextTomorrow, { at: value.at })
        : fill(text.nextOn, { day: new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" }).format(next), at: value.at });
  return `${last} · ${when}`;
}

export type BackupSlot = "kept" | "next" | "free";

const MAX_SLOTS = 30;

/**
 * The bar in the status band, a pill per copy kept: filled for the copies
 * there, dashed for the next while the switch is on. Past thirty the bar
 * stays thirty long and fills in proportion, so it never wraps.
 */
export function backupSlots(stored: number, keep: number, on: boolean): BackupSlot[] {
  const there = Math.min(stored, keep);
  const length = Math.min(keep, MAX_SLOTS);
  const filled = keep > MAX_SLOTS ? Math.round((there / keep) * length) : there;
  return Array.from({ length }, (_, i) => (i < filled ? "kept" : i === filled && on ? "next" : "free"));
}

/** The line under the bar: the copies there against those kept. */
export function backupKept(stored: number, keep: number, text: AutoBackupCardText): string {
  return fill(text.kept, { count: Math.min(stored, keep), keep });
}

/** The keys behind the password buttons, which pick their glyphs (glyphFor). */
export interface AutoBackupCardLabelKeys {
  save: string;
  remove: string;
}

export const AUTO_BACKUP_CARD_KEYS: AutoBackupCardLabelKeys = { save: "save", remove: "delete" };

/** A count typed into the days or the copies to keep, or null until it is a whole number from 1 to `max`. */
export function backupCount(raw: string, max: number): number | null {
  const n = Number(raw);
  return raw.trim() !== "" && Number.isInteger(n) && n >= 1 && n <= max ? n : null;
}

/** The word for that many days, "day" or "days", which stands inside the days field. */
export function dayUnit(count: number, lang: string): string {
  const parts = new Intl.NumberFormat(lang, { style: "unit", unit: "day", unitDisplay: "long" }).formatToParts(count);
  return parts.find((p) => p.type === "unit")?.value ?? "";
}

/**
 * The switch that takes the stored credentials into backups and exports. It
 * only turns on once the copies are locked, by the backup password or by the
 * app's own key, and says why while they are not.
 */
export function backupCredentialsRow(
  on: boolean,
  lock: CopiesLock,
  text: AutoBackupCardText,
): { checked: boolean; refused: string | undefined } {
  if (copiesLocked(lock)) return { checked: on, refused: undefined };
  return { checked: false, refused: lock.passwordCall ? text.credentialsWaiting : text.credentialsUnlocked };
}
