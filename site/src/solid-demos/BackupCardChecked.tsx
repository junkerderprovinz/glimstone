import { createSignal } from "solid-js";
import { BackupCard, type BackupExportOptions } from "@glimstone/solid";
import { BACKUP_FILE_APP, BACKUP_FILE_TEXT, SEALED_ACCEPT, demoCheck, demoCheckedImport, demoSealedExport, sealedFileLock } from "../backupFileData";

// An app that can seal its exports and checks a file before the import. A file
// sealed by another instance opens with bravo-key, a locked one with castle-keep.
export default function BackupCardChecked() {
  const [said, setSaid] = createSignal("Nothing yet.");
  return (
    <div class="backup-card-demo">
      <BackupCard
        text={BACKUP_FILE_TEXT}
        app={BACKUP_FILE_APP}
        sealable
        accept={SEALED_ACCEPT}
        onExport={async (password: string, options: BackupExportOptions) => {
          const doc = await demoSealedExport(password, options);
          setSaid(options.sealed ? "Exported sealed." : "Exported.");
          return doc;
        }}
        locked={sealedFileLock}
        check={demoCheck}
        onImport={(file, password) => demoCheckedImport(file, password).then(() => setSaid(`Imported ${file.name}.`))}
      />
      <output data-hook="said">{said()}</output>
    </div>
  );
}
