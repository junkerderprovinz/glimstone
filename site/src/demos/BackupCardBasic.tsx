import { useState } from "react";
import { BackupCard } from "@glimstone/react";
import { BACKUP_FILE_APP, BACKUP_FILE_TEXT, backupFileLocked, demoExport, demoImport } from "../backupFileData";

// The password that opens a locked export is castle-keep.
export default function BackupCardBasic() {
  const [said, setSaid] = useState("Nothing yet.");
  return (
    <div className="backup-card-demo">
      <BackupCard
        text={BACKUP_FILE_TEXT}
        app={BACKUP_FILE_APP}
        onExport={async (password) => {
          const doc = await demoExport(password);
          setSaid(password ? "Exported with a password." : "Exported without a password.");
          return doc;
        }}
        onImport={(file, password) => demoImport(file, password).then(() => setSaid(`Imported ${file.name}.`))}
        locked={backupFileLocked}
      />
      <output data-hook="said">{said}</output>
    </div>
  );
}
