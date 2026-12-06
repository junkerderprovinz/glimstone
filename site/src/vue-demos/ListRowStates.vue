<script setup lang="ts">
import { ref } from "vue";
import { ListRow, Pill, type ListRowAction } from "@glimstone/vue";
import { glyph, Glyph } from "../vue/glyph";

const last = ref("nothing yet");
const running: ListRowAction = { label: "Run now", labelKey: "run", glyph: glyph("IconPlay"), disabled: true, tip: "It is running already.", onClick: () => (last.value = "Run now") };
const run: ListRowAction = { label: "Run now", labelKey: "run", glyph: glyph("IconPlay"), tip: "Copies the new photos now, outside the schedule.", onClick: () => (last.value = "Run now") };
</script>

<template>
  <div style="display: grid; gap: 2px; width: 100%; max-width: 560px">
    <ListRow name="photos-sync" :status="{ tone: 'active', label: 'Running' }" :action="running">
      <template #tile><Glyph name="IconCloud" /></template>
    </ListRow>
    <ListRow name="camera-roll" :status="{ tone: 'idle', label: 'Away', tip: 'The drive is not connected.' }" :action="run">
      <template #tile><Glyph name="IconFolder" /></template>
      <template #badges><Pill class="glim-num">18 GB</Pill></template>
    </ListRow>
    <output>Last choice: {{ last }}.</output>
  </div>
</template>
