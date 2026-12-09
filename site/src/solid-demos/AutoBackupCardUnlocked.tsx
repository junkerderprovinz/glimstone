import { createSignal } from "solid-js";
import { AutoBackupCard } from "@glimstone/solid";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_TEXT, BACKUP_UNLOCKED_START, backupFolderError, backupLatest, pickBackupFolder } from "../backupData";

// An app that leaves the copies unlocked and turns down a folder that is no
// full path. Picking a folder clears the line under the field.
export default function AutoBackupCardUnlocked() {
  const [value, setValue] = createSignal(BACKUP_UNLOCKED_START);
  const latest = backupLatest();
  return (
    <div class="backup-card-demo">
      <AutoBackupCard
        value={value()}
        onChange={setValue}
        sealed={false}
        latest={latest}
        text={BACKUP_TEXT}
        app={BACKUP_APP}
        lang="en"
        pickFolder={pickBackupFolder}
        folderPlaceholder={BACKUP_FOLDER}
        folderError={backupFolderError(value().folder)}
      />
    </div>
  );
}
