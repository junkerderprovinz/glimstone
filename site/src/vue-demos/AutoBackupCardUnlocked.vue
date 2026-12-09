<script setup lang="ts">
import { ref } from "vue";
import { AutoBackupCard } from "@glimstone/vue";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_TEXT, BACKUP_UNLOCKED_START, backupFolderError, backupLatest, pickBackupFolder } from "../backupData";

// An app that leaves the copies unlocked and turns down a folder that is no
// full path. Picking a folder clears the line under the field.
const value = ref(BACKUP_UNLOCKED_START);
const latest = backupLatest();
</script>

<template>
  <div class="backup-card-demo">
    <AutoBackupCard
      v-model="value"
      :sealed="false"
      :latest="latest"
      :text="BACKUP_TEXT"
      :app="BACKUP_APP"
      lang="en"
      :pick-folder="pickBackupFolder"
      :folder-placeholder="BACKUP_FOLDER"
      :folder-error="backupFolderError(value.folder)"
    />
  </div>
</template>
