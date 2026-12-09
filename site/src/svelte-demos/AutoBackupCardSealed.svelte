<script lang="ts">
  import { AutoBackupCard } from "@glimstone/svelte";
  import { BACKUP_APP, BACKUP_FOLDER, BACKUP_SEALED_START, BACKUP_TEXT, backupLatest } from "../backupData";

  // An app that backs up every few days without a time of day and locks the
  // copies with its own key, so it hands in no password call.
  let value = $state(BACKUP_SEALED_START);
  const latest = backupLatest();
</script>

<div class="backup-card-demo">
  <AutoBackupCard bind:value {latest} text={BACKUP_TEXT} app={BACKUP_APP} lang="en" folderPlaceholder={BACKUP_FOLDER} />
</div>
