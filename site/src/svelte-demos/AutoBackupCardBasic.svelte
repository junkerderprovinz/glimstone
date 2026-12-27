<script lang="ts">
  import { AutoBackupCard, Button } from "@glimstone/svelte";
  import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_STORED, BACKUP_TEXT, backupLatest, pickBackupFolder } from "../backupData";

  // A schedule with a password set, which lets the credentials go along, and
  // the app's Export and Import at the card's end.
  let value = $state(BACKUP_START);
  let credentials = $state(true);
  const latest = backupLatest();
</script>

<div class="backup-card-demo">
  <AutoBackupCard
    bind:value
    locked
    {credentials}
    onCredentials={(on: boolean) => (credentials = on)}
    {latest}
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
