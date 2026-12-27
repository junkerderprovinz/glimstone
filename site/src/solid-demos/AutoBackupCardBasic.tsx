import { createSignal } from "solid-js";
import { AutoBackupCard, Button } from "@glimstone/solid";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_STORED, BACKUP_TEXT, backupLatest, pickBackupFolder } from "../backupData";

// A schedule with a password set, which lets the credentials go along, and
// the app's Export and Import at the card's end.
export default function AutoBackupCardBasic() {
  const [value, setValue] = createSignal(BACKUP_START);
  const [credentials, setCredentials] = createSignal(true);
  const latest = backupLatest();
  return (
    <div class="backup-card-demo">
      <AutoBackupCard
        value={value()}
        onChange={setValue}
        locked
        credentials={credentials()}
        onCredentials={setCredentials}
        latest={latest}
        stored={BACKUP_STORED}
        text={BACKUP_TEXT}
        app={BACKUP_APP}
        lang="en"
        pickFolder={pickBackupFolder}
        folderPlaceholder={BACKUP_FOLDER}
      >
        <Button label="Export settings" labelKey="export" />
        <Button label="Import settings" labelKey="import" />
      </AutoBackupCard>
    </div>
  );
}
