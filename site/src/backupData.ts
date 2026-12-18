// A made-up app for the automatic backups demos. It already has a backup
// password, its folder holds nine of the fourteen copies it keeps, the newest
// three hours old, and its folder picker answers at once with one folder. A
// password shorter than four characters is turned down, as an app's own rule
// would be.
import { componentText, AUTO_BACKUP_DEFAULTS, type AutoBackupSettings } from "@glimstone/core";

export const BACKUP_TEXT = componentText("en").autoBackupCard;

export const BACKUP_APP = "Bravo";

export const BACKUP_START: AutoBackupSettings = { ...AUTO_BACKUP_DEFAULTS, keep: 14 };

export const BACKUP_STORED = 9;

// An app that backs up on its own clock and locks the copies with its own key.
export const BACKUP_SEALED_START = { on: true, everyDays: 3, keep: 7, folder: "" };

export const BACKUP_FOLDER = "/config/backups";

export const backupLatest = () => new Date(Date.now() - 3 * 60 * 60 * 1000);

export const pickBackupFolder = () => "/mnt/user/backups/bravo";

export function demoBackupPassword(password: string): Promise<void> {
  return new Promise((done, fail) =>
    setTimeout(() => (password && password.length < 4 ? fail(new Error("Use at least four characters.")) : done()), 300),
  );
}

// An app that leaves the copies unlocked and wants the folder as a full path.
export const BACKUP_UNLOCKED_START: AutoBackupSettings = { on: true, everyDays: 1, at: "03:00", keep: 7, folder: "backups" };

export const backupFolderError = (folder: string) => (folder === "" || folder.startsWith("/") ? undefined : "Use a full path that starts with /.");
