<script setup lang="ts">
import { ref } from "vue";
import { BackupCard } from "@glimstone/vue";
import type { BackupExportOptions, BackupFile } from "@glimstone/core";
import { BACKUP_FILE_APP, BACKUP_FILE_TEXT, SEALED_ACCEPT, demoCheck, demoCheckedImport, demoSealedExport, sealedFileLock } from "../backupFileData";

// An app that can seal its exports and checks a file before the import. A file
// sealed by another instance opens with bravo-key, a locked one with castle-keep.
const said = ref("Nothing yet.");

async function onExport(password: string, options: BackupExportOptions) {
  const doc = await demoSealedExport(password, options);
  said.value = options.sealed ? "Exported sealed." : "Exported.";
  return doc;
}

async function onImport(file: BackupFile, password: string) {
  await demoCheckedImport(file, password);
  said.value = `Imported ${file.name}.`;
}
</script>

<template>
  <div class="backup-card-demo">
    <BackupCard
      :text="BACKUP_FILE_TEXT"
      :app="BACKUP_FILE_APP"
      sealable
      :accept="SEALED_ACCEPT"
      :on-export="onExport"
      :locked="sealedFileLock"
      :check="demoCheck"
      :on-import="onImport"
    />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
