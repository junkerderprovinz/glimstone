<script lang="ts">
  import { AutoBackupCard } from "@glimstone/svelte";
  import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_TEXT, backupLatest, demoBackupPassword, pickBackupFolder } from "../backupData";

  // A schedule with a password set, which lets the credentials go along. A
  // password shorter than four characters is turned down, and the reason stands
  // under the field.
  let value = $state(BACKUP_START);
  let locked = $state(true);
  let credentials = $state(true);
  const latest = backupLatest();
  const onPassword = (password: string) => demoBackupPassword(password).then(() => (locked = password !== ""));
</script>

<div class="backup-card-demo">
  <AutoBackupCard
    bind:value
    {locked}
    {credentials}
    onCredentials={(on: boolean) => (credentials = on)}
    {onPassword}
    {latest}
    text={BACKUP_TEXT}
    app={BACKUP_APP}
    lang="en"
    pickFolder={pickBackupFolder}
    folderPlaceholder={BACKUP_FOLDER}
  />
</div>
