// The settings backup card without a framework ("The settings backup card" in
// design-language.md): Export writes every setting to one file, locked with a
// password if one is given, and Import puts such a file back in place of the
// settings. The app builds and reads the file, so the card names no route.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import type { PasswordFieldText } from "./passwordField.ts";

export type BackupCardText = ComponentWords["backupCard"] & { passwordField: PasswordFieldText };

export function backupCardText(w: ComponentWords): BackupCardText {
  return { ...w.backupCard, passwordField: w.passwordField };
}

export const BACKUP_CARD_TEXT: BackupCardText = backupCardText(en);

/** A file picked for Import, with its contents read as text. */
export interface BackupFile {
  name: string;
  text: string;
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
export function backupFileName(app: string, now = new Date()): string {
  const name = app.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const two = (n: number) => String(n).padStart(2, "0");
  return `${name}-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`;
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
  return file ? { name: file.name, text: await file.text() } : null;
}
