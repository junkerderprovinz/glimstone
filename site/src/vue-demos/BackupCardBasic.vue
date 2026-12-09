<script setup lang="ts">
import { ref } from "vue";
import { BackupCard } from "@glimstone/vue";
import { BACKUP_FILE_APP, BACKUP_FILE_TEXT, backupFileLocked, demoExport, demoImport } from "../backupFileData";
import type { BackupFile } from "@glimstone/core";

// The password that opens a locked export is castle-keep.
const said = ref("Nothing yet.");

async function onExport(password: string) {
  const doc = await demoExport(password);
  said.value = password ? "Exported with a password." : "Exported without a password.";
  return doc;
}

async function onImport(file: BackupFile, password: string) {
  await demoImport(file, password);
  said.value = `Imported ${file.name}.`;
}
</script>

<template>
  <div class="backup-card-demo">
    <BackupCard :text="BACKUP_FILE_TEXT" :app="BACKUP_FILE_APP" :on-export="onExport" :on-import="onImport" :locked="backupFileLocked" />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
