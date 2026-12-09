<script lang="ts">
  import { AutoBackupCard } from "@glimstone/svelte";
  import { BACKUP_APP, BACKUP_FOLDER, BACKUP_TEXT, BACKUP_UNLOCKED_START, backupFolderError, backupLatest, pickBackupFolder } from "../backupData";

  // An app that leaves the copies unlocked and turns down a folder that is no
  // full path. Picking a folder clears the line under the field.
  let value = $state(BACKUP_UNLOCKED_START);
  const latest = backupLatest();
</script>

<div class="backup-card-demo">
  <AutoBackupCard
    bind:value
    sealed={false}
    {latest}
    text={BACKUP_TEXT}
    app={BACKUP_APP}
    lang="en"
    pickFolder={pickBackupFolder}
    folderPlaceholder={BACKUP_FOLDER}
    folderError={backupFolderError(value.folder)}
  />
</div>
