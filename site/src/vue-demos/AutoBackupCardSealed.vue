<script setup lang="ts">
import { ref } from "vue";
import { AutoBackupCard } from "@glimstone/vue";
import { BACKUP_APP, BACKUP_FOLDER, BACKUP_SEALED_START, BACKUP_TEXT, backupLatest } from "../backupData";

// An app that backs up every few days without a time of day and locks the
// copies with its own key, so it hands in no password call.
const value = ref(BACKUP_SEALED_START);
const latest = backupLatest();
</script>

<template>
  <div class="backup-card-demo">
    <AutoBackupCard v-model="value" :latest="latest" :text="BACKUP_TEXT" :app="BACKUP_APP" lang="en" :folder-placeholder="BACKUP_FOLDER" />
  </div>
</template>
