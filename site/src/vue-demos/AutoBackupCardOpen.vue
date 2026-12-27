<script setup lang="ts">
import { ref } from "vue";
import { AutoBackupCard } from "@glimstone/vue";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_START, BACKUP_STORED, BACKUP_TEXT, backupLatest } from "../backupData";

// An app whose sign-in card has no password yet, so the copies are open and
// the credentials stay out until one is set there.
const value = ref(BACKUP_START);
const credentials = ref(true);
const latest = backupLatest();
</script>

<template>
  <div class="backup-card-demo">
    <AutoBackupCard
      v-model="value"
      :locked="false"
      v-model:credentials="credentials"
      :latest="latest"
      :stored="BACKUP_STORED"
      :text="BACKUP_TEXT"
      :app="BACKUP_APP"
      lang="en"
      :folder-placeholder="BACKUP_FOLDER"
    />
  </div>
</template>
