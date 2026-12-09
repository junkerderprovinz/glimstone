// A made-up app for the settings backup demos. Its export is a small JSON file
// that says whether a password locks it, its import takes only such a file,
// and the password that opens a locked one is castle-keep.
import { componentText, BackupPasswordError, type BackupFile } from "@glimstone/core";

export const BACKUP_FILE_TEXT = componentText("en").backupCard;

export const BACKUP_FILE_APP = "Bravo";

export function demoExport(password: string): Promise<string> {
  return new Promise((done) => setTimeout(() => done(JSON.stringify({ app: "Bravo", locked: password !== "", settings: { theme: "dark" } })), 200));
}

function parsed(file: BackupFile): { app?: string; locked?: boolean } | null {
  try {
    return JSON.parse(file.text);
  } catch {
    return null;
  }
}

export const backupFileLocked = (file: BackupFile) => parsed(file)?.locked === true;

export function demoImport(file: BackupFile, password: string): Promise<void> {
  return new Promise((done, fail) =>
    setTimeout(() => {
      const doc = parsed(file);
      if (doc?.app !== "Bravo") fail(new Error("That file is not a Bravo backup."));
      else if (doc.locked && password !== "castle-keep") fail(new BackupPasswordError());
      else done();
    }, 200),
  );
}
