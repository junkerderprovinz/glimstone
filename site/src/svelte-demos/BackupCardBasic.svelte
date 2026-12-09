<script lang="ts">
  import { BackupCard } from "@glimstone/svelte";
  import type { BackupFile } from "@glimstone/core";
  import { BACKUP_FILE_APP, BACKUP_FILE_TEXT, backupFileLocked, demoExport, demoImport } from "../backupFileData";

  // The password that opens a locked export is castle-keep.
  let said = $state("Nothing yet.");

  async function onExport(password: string) {
    const doc = await demoExport(password);
    said = password ? "Exported with a password." : "Exported without a password.";
    return doc;
  }

  async function onImport(file: BackupFile, password: string) {
    await demoImport(file, password);
    said = `Imported ${file.name}.`;
  }
</script>

<div class="backup-card-demo">
  <BackupCard text={BACKUP_FILE_TEXT} app={BACKUP_FILE_APP} {onExport} {onImport} locked={backupFileLocked} />
  <output data-hook="said">{said}</output>
</div>
