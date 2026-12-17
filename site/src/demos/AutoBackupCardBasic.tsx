import { useState } from "react";
import { AutoBackupCard } from "@glimstone/react";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_TEXT, backupLatest, demoBackupPassword, pickBackupFolder } from "../backupData";

// A schedule with a password set, which lets the credentials go along. A
// password shorter than four characters is turned down, and the reason stands
// under the field.
export default function AutoBackupCardBasic() {
  const [value, setValue] = useState(BACKUP_START);
  const [locked, setLocked] = useState(true);
  const [credentials, setCredentials] = useState(true);
  const [latest] = useState(backupLatest);
  return (
    <div className="backup-card-demo">
      <AutoBackupCard
        value={value}
        onChange={setValue}
        locked={locked}
        credentials={credentials}
        onCredentials={setCredentials}
        onPassword={(password) => demoBackupPassword(password).then(() => setLocked(password !== ""))}
        latest={latest}
        text={BACKUP_TEXT}
        app={BACKUP_APP}
        lang="en"
        pickFolder={pickBackupFolder}
        folderPlaceholder={BACKUP_FOLDER}
      />
    </div>
  );
}
