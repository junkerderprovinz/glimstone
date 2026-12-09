<script setup lang="ts">
import { ref } from "vue";
import { ListRow, Pill, type ListRowAction, type ListRowMenu } from "@glimstone/vue";
import { glyph, Glyph } from "../vue/glyph";

const ROWS = [
  { name: "ubuntu-24.04.iso", size: "5.8 GB" },
  { name: "holiday-photos.zip", size: "1.2 GB" },
];
const opened = ref(0);
const last = ref("nothing yet");
const pause = (name: string): ListRowAction => ({ label: "Pause", labelKey: "pause", glyph: glyph("IconPause"), onClick: () => (last.value = `Pause ${name}`) });
const remove = (name: string): ListRowAction => ({ label: "Delete", labelKey: "delete", onClick: () => (last.value = `Delete ${name}`) });
const menu = (name: string): ListRowMenu => ({
  label: "More",
  items: [
    { label: "Copy link", glyph: glyph("IconCopy"), onSelect: () => (last.value = `Copy link ${name}`) },
    { label: "Open folder", glyph: glyph("IconFolderOpen"), onSelect: () => (last.value = `Open folder ${name}`) },
  ],
});
</script>

<template>
  <div style="display: grid; gap: 2px; width: 100%; max-width: 560px">
    <ListRow v-for="r in ROWS" :key="r.name" :name="r.name" :action="pause(r.name)" :remove="remove(r.name)" :menu="menu(r.name)" @click="opened++">
      <template #tile><Glyph name="IconDownload" /></template>
      <template #badges><Pill class="glim-num">{{ r.size }}</Pill></template>
    </ListRow>
    <output>Opened {{ opened }}. Last choice: {{ last }}.</output>
  </div>
</template>
