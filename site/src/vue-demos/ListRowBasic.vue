<script setup lang="ts">
import { ref } from "vue";
import { ListRow, Pill, type ListRowAction, type ListRowMenu } from "@glimstone/vue";
import { glyph, Glyph } from "../vue/glyph";

const opened = ref(0);
const last = ref("nothing yet");
const LONG = "/mnt/user/media/series/a-very-long-name-that-does-not-fit-beside-its-badges-and-its-buttons-in-one-row/season-01";
const run: ListRowAction = { label: "Run", labelKey: "run", glyph: glyph("IconPlay"), onClick: () => (last.value = "Run") };
const menu: ListRowMenu = {
  label: "More",
  items: [
    { label: "Pause", glyph: glyph("IconPause"), onSelect: () => (last.value = "Pause") },
    { label: "Edit", glyph: glyph("IconPencil"), onSelect: () => (last.value = "Edit") },
    { label: "Show runs", glyph: glyph("IconLog"), onSelect: () => (last.value = "Show runs") },
    { label: "Delete", glyph: glyph("IconTrash"), onSelect: () => (last.value = "Delete") },
  ],
};
</script>

<template>
  <div style="display: grid; gap: 2px; width: 100%; max-width: 560px">
    <ListRow name="nightly-backup" tip="Runs at three in the morning." :action="run" :menu="menu" @click="opened++">
      <template #tile><Glyph name="IconFolder" /></template>
      <template #badges><Pill class="glim-num">2.4 GB</Pill></template>
    </ListRow>
    <ListRow name="archive-copy" :status="{ tone: 'fail', label: 'Failed' }" :action="run" :menu="menu">
      <template #tile><Glyph name="IconCloud" /></template>
    </ListRow>
    <ListRow name="weekly-offsite" meta="Last run yesterday, 22:00 · next on Sunday" steady :action="run" :menu="menu">
      <template #tile><Glyph name="IconCloud" /></template>
    </ListRow>
    <ListRow :name="LONG" mono :menu="menu">
      <template #tile><Glyph name="IconFolder" /></template>
      <template #badges><Pill class="glim-num">12 GB</Pill></template>
    </ListRow>
    <output>Opened {{ opened }}. Last choice: {{ last }}.</output>
  </div>
</template>
