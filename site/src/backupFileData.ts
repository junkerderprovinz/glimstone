// A made-up app for the settings backup demos. Its export is a small JSON file
// that says whether a password locks it, its import takes only such a file,
// and the password that opens a locked one is castle-keep.
import { componentText, BackupPasswordError, type BackupExportOptions, type BackupFile, type BackupLock } from "@glimstone/core";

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

// A second app that seals its exports with a key of its own and checks a file
// before it imports it. A file sealed by another instance asks for that
// instance's key, which is bravo-key here.
export const SEALED_ACCEPT = ".json,.sealed,.zip";

export const SEALED_KEY_TEXT = {
  label: "App key",
  note: "Another instance of Bravo sealed this file. Enter its app key to open it.",
  wrong: "That key doesn't open this file.",
};

export function demoSealedExport(password: string, options: BackupExportOptions): Promise<string | Blob> {
  const doc = JSON.stringify({ app: "Bravo", locked: password !== "", sealed: options.sealed, settings: { theme: "dark" } });
  return new Promise((done) => setTimeout(() => done(options.sealed ? new Blob([doc], { type: "application/octet-stream" }) : doc), 200));
}

export function sealedFileLock(file: BackupFile): BackupLock {
  const doc = parsed(file) as { locked?: boolean; sealed?: boolean } | null;
  return doc?.sealed ? SEALED_KEY_TEXT : doc?.locked === true;
}

function opened(file: BackupFile, secret: string): Promise<void> {
  return new Promise((done, fail) =>
    setTimeout(() => {
      const doc = parsed(file) as { app?: string; locked?: boolean; sealed?: boolean } | null;
      if (doc?.app !== "Bravo") fail(new Error("That file is not a Bravo backup."));
      else if (doc.sealed && secret !== "bravo-key") fail(new BackupPasswordError());
      else if (doc.locked && !doc.sealed && secret !== "castle-keep") fail(new BackupPasswordError());
      else done();
    }, 200),
  );
}

export const demoCheck = (file: BackupFile, secret: string): Promise<readonly string[]> =>
  opened(file, secret).then(() => ["Theme: dark", "Language: English", `Read from ${file.data.size} bytes`]);

export const demoCheckedImport = opened;
