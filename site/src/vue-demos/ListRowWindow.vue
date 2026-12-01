<script setup lang="ts">
import { ref } from "vue";
import { Button, ListRow, Window, type ListRowAction, type ListRowMenu } from "@glimstone/vue";
import { glyph, Glyph } from "../vue/glyph";

const TEXT = { cancel: "Cancel", close: "Close" };
const still = () => {};

const open = ref(false);
const run: ListRowAction = { label: "Run", labelKey: "run", glyph: glyph("IconPlay"), onClick: still };
const menu: ListRowMenu = {
  label: "More",
  items: [
    { label: "Pause", glyph: glyph("IconPause"), onSelect: still },
    { label: "Edit", glyph: glyph("IconPencil"), onSelect: still },
    { label: "Delete", glyph: glyph("IconTrash"), onSelect: still },
  ],
};
</script>

<template>
  <Button label="Show the jobs" :label-key="null" @click="open = true" />
  <Window v-if="open" title="Jobs" size="wide" :text="TEXT" @close="open = false">
    <div style="display: grid; gap: 2px">
      <ListRow name="nightly-backup" :action="run" :menu="menu">
        <template #tile><Glyph name="IconFolder" /></template>
      </ListRow>
      <ListRow name="weekly-offsite" :action="run" :menu="menu">
        <template #tile><Glyph name="IconCloud" /></template>
      </ListRow>
    </div>
  </Window>
</template>
