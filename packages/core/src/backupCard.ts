// The settings backup card without a framework ("The settings backup card" in
// design-language.md): Export writes every setting to one file, locked with a
// password or sealed with the app's key, and Import puts such a file back in
// place of the settings. The app builds, reads and checks the file, so the
// card names no route.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { fill } from "./fortressText.ts";
import type { PasswordFieldText } from "./passwordField.ts";

export type BackupCardText = ComponentWords["backupCard"] & { passwordField: PasswordFieldText };

export function backupCardText(w: ComponentWords): BackupCardText {
  return { ...w.backupCard, passwordField: w.passwordField };
}

export const BACKUP_CARD_TEXT: BackupCardText = backupCardText(en);

/** A file picked for Import, with its contents read as text and the file itself for an archive. */
export interface BackupFile {
  name: string;
  text: string;
  data: Blob;
}

/** What the export window chose besides the password. */
export interface BackupExportOptions {
  /** Sealed with the app's key, in which case the password is empty. */
  sealed: boolean;
}

/** The words of the field a locked file asks for, such as another instance's key. */
export interface BackupSecretText {
  label: string;
  /** Under the field until something is typed. */
  note: string;
  /** Under the field after the app turned the secret down. */
  wrong: string;
}

/** How a picked file is locked: not at all, with a password, or with a secret the app words itself. */
export type BackupLock = boolean | BackupSecretText;

/** A picked file on its way in, as the import window shows it. */
export interface BackupAsked {
  file: BackupFile;
  /** The field the file asks for, or null for a file without a lock. */
  secret: BackupSecretText | null;
  wrong: boolean;
  /** The app's check of the file, once it is in. The window then asks to confirm it. */
  report?: readonly string[];
  /** The secret the report was made with, which the import is handed. */
  key: string;
}

/** The keys behind Export and Import, which pick their glyphs (glyphFor). */
export interface BackupCardLabelKeys {
  export: string;
  import: string;
}

export const BACKUP_CARD_KEYS: BackupCardLabelKeys = { export: "export", import: "import" };

/** What an app's onImport rejects with when the password does not open the file, so the card asks for it again. */
export class BackupPasswordError extends Error {
  override name = "BackupPasswordError";
}

/** Told by name, so an error thrown by another copy of the package counts too. */
export function isBackupPasswordError(e: unknown): boolean {
  return e instanceof Error && e.name === "BackupPasswordError";
}

/** The saved file's name: the app's name in plain letters and the day, such as bravo-2026-12-09.json. */
export function backupFileName(app: string, now = new Date(), ending = "json"): string {
  const name = app.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const two = (n: number) => String(n).padStart(2, "0");
  return `${name}-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.${ending}`;
}

/** The saved file's ending: .sealed for a sealed export, .zip for a zip by its type, .json otherwise. */
export function backupExtension(data: string | Blob, sealed: boolean): string {
  if (sealed) return "sealed";
  return typeof data !== "string" && data.type === "application/zip" ? "zip" : "json";
}

/** The field a picked file asks for, in the card's password words unless the app brought its own. */
export function backupSecret(lock: BackupLock | undefined, text: BackupCardText): BackupSecretText | null {
  if (!lock) return null;
  return lock === true ? { label: text.password, note: text.locked, wrong: text.wrongPassword } : lock;
}

/**
 * The import window's question. With a check the window asks once, over the
 * report, so a locked file's first window only takes the secret.
 */
export function backupImportQuestion(asked: BackupAsked, text: BackupCardText, checked: boolean): string | null {
  if (asked.report) return fill(text.reportAsk, { file: asked.file.name });
  return checked ? null : fill(text.importAsk, { file: asked.file.name });
}

/** An export goes without a password, or once the password has been typed the same twice. */
export function backupExportReady(password: string, confirmed: boolean): boolean {
  return password === "" || confirmed;
}

/** Hands the export to the browser as a download. */
export function saveBackupFile(name: string, data: string | Blob): void {
  const blob = typeof data === "string" ? new Blob([data], { type: "application/json" }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  // The download has its own copy once the click has run.
  setTimeout(() => URL.revokeObjectURL(url));
}

/** Reads the file an <input type="file"> holds, or nothing when it holds none. */
export async function readBackupFile(input: HTMLInputElement): Promise<BackupFile | null> {
  const file = input.files?.[0];
  // Emptied, so picking the same file again still fires a change.
  input.value = "";
  return file ? { name: file.name, text: await file.text(), data: file } : null;
}
