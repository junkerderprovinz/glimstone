<script lang="ts">
  import { AutoBackupCard } from "@glimstone/svelte";
  import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_STORED, BACKUP_TEXT, backupLatest } from "../backupData";

  // An app whose sign-in card has no password yet, so the copies are open and
  // the credentials stay out until one is set there.
  let value = $state(BACKUP_START);
  let credentials = $state(true);
  const latest = backupLatest();
</script>

<div class="backup-card-demo">
  <AutoBackupCard
    bind:value
    locked={false}
    {credentials}
    onCredentials={(on: boolean) => (credentials = on)}
    {latest}
    stored={BACKUP_STORED}
    text={BACKUP_TEXT}
    app={BACKUP_APP}
    lang="en"
    folderPlaceholder={BACKUP_FOLDER}
  />
</div>
