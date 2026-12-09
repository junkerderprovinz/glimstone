import { useState } from "react";
import { AutoBackupCard } from "@glimstone/react";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_SEALED_START, BACKUP_TEXT, backupLatest } from "../backupData";

// An app that backs up every few days without a time of day and locks the
// copies with its own key, so it hands in no password call.
export default function AutoBackupCardSealed() {
  const [value, setValue] = useState(BACKUP_SEALED_START);
  const [latest] = useState(backupLatest);
  return (
    <div className="backup-card-demo">
      <AutoBackupCard value={value} onChange={setValue} latest={latest} text={BACKUP_TEXT} app={BACKUP_APP} lang="en" folderPlaceholder={BACKUP_FOLDER} />
    </div>
  );
}
