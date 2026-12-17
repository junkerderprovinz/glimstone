<script setup lang="ts">
import { ref } from "vue";
import { AutoBackupCard } from "@glimstone/vue";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_TEXT, backupLatest, demoBackupPassword, pickBackupFolder } from "../backupData";

// A schedule with a password set, which lets the credentials go along. A
// password shorter than four characters is turned down, and the reason stands
// under the field.
const value = ref(BACKUP_START);
const locked = ref(true);
const credentials = ref(true);
const latest = backupLatest();
const onPassword = (password: string) => demoBackupPassword(password).then(() => (locked.value = password !== ""));
</script>

<template>
  <div class="backup-card-demo">
    <AutoBackupCard
      v-model="value"
      :locked="locked"
      v-model:credentials="credentials"
      :on-password="onPassword"
      :latest="latest"
      :text="BACKUP_TEXT"
      :app="BACKUP_APP"
      lang="en"
      :pick-folder="pickBackupFolder"
      :folder-placeholder="BACKUP_FOLDER"
    />
  </div>
</template>
