import { useState } from "react";
import { AutoBackupCard } from "@glimstone/react";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_STORED, BACKUP_TEXT, backupLatest } from "../backupData";

// An app whose sign-in card has no password yet, so the copies are open and
// the credentials stay out until one is set there.
export default function AutoBackupCardOpen() {
  const [value, setValue] = useState(BACKUP_START);
  const [credentials, setCredentials] = useState(true);
  const [latest] = useState(backupLatest);
  return (
    <div className="backup-card-demo">
      <AutoBackupCard
        value={value}
        onChange={setValue}
        locked={false}
        credentials={credentials}
        onCredentials={setCredentials}
        latest={latest}
        stored={BACKUP_STORED}
        text={BACKUP_TEXT}
        app={BACKUP_APP}
        lang="en"
        folderPlaceholder={BACKUP_FOLDER}
      />
    </div>
  );
}
