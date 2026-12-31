<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { ActionColumn, Button, type ColumnEntry } from "@glimstone/vue";
import { glyph } from "../vue/glyph";

const open = ref(false);
const last = ref("nothing yet");
const add = shallowRef<{ el: HTMLButtonElement | null } | null>(null);

const pick = (what: string) => () => {
  open.value = false;
  last.value = what;
};
const entries: ColumnEntry[] = [
  { id: "import", label: "Import a file", glyph: glyph("IconUpload"), onSelect: pick("Import a file") },
  { id: "device", label: "Another device", glyph: glyph("IconPhone"), reason: "No other device is paired yet.", onSelect: pick("Another device") },
  { id: "folder", label: "Folder", glyph: glyph("IconFolder"), attrs: { "data-tour": "folder" }, onSelect: pick("Folder") },
];
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; width: 100%">
    <span data-last>Last choice: {{ last }}.</span>
    <Button ref="add" label="Add" label-key="add" :glyph="glyph('IconAdd')" tone="accent" aria-haspopup="menu" :aria-expanded="open" @click="open = true" />
    <ActionColumn v-if="open" label="Add" :entries="entries" :anchor="add?.el ?? null" :text="{ cancel: 'Cancel' }" @close="open = false" />
  </div>
</template>
