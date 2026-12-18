<script setup lang="ts">
import { ref } from "vue";
import { Button, Card, FolderWindow, type FolderWindowPlace } from "@glimstone/vue";
import { FOLDER_WINDOW_TEXT } from "@glimstone/core";
import { FOLDER_ELSEWHERE, FOLDER_SILENT, FOLDER_START, browseFolders, makeFolder, pickedLine } from "../folderData";
import { glyph } from "../vue/glyph";

const PLACES: FolderWindowPlace[] = [
  { path: "volume:wd-8f3a/", label: "Backup disk", sub: "USB drive", mark: glyph("IconTabStorage") },
  { path: "nas:", label: "Family NAS", sub: "SFTP", mark: glyph("IconServer") },
  { path: "cabin:", label: "Cabin Pi", sub: "SFTP", mark: glyph("IconServer") },
  { path: "/mnt/disks/usb", label: "USB stick", sub: "Not plugged in", mark: glyph("IconTabStorage"), whole: true },
];

const start = ref<string | null>(null);
const hidden = ref(false);
const picked = ref<string | null>(null);
function pick(path: string) {
  start.value = null;
  picked.value = path;
}
</script>

<template>
  <Card title="Backup job" :hue-index="5">
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
      <Button label="Choose a folder" label-key="open" @click="start = FOLDER_START" />
      <Button label="Start somewhere unknown" label-key="open" @click="start = FOLDER_ELSEWHERE" />
      <Button label="Start on Cabin Pi" label-key="open" @click="start = FOLDER_SILENT" />
      <output>{{ pickedLine(picked) }}</output>
      <FolderWindow
        v-if="start !== null"
        v-model:show-hidden="hidden"
        :path="start"
        :browse="browseFolders"
        :make-folder="makeFolder"
        :places="PLACES"
        :text="FOLDER_WINDOW_TEXT"
        @pick="pick"
        @close="start = null"
      />
    </div>
  </Card>
</template>
