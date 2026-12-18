<script setup lang="ts">
import { ref } from "vue";
import { ListRow, RunLegend, RunStrip, type ListRowAction, type ListRowMenu } from "@glimstone/vue";
import { glyph, Glyph } from "../vue/glyph";
import { STRIP_JOBS } from "../runsData";

const last = ref("nothing yet");
const run = (name: string): ListRowAction => ({ label: "Run now", labelKey: null, glyph: glyph("IconPlay"), onClick: () => (last.value = `Run ${name}`) });
const menu = (name: string): ListRowMenu => ({
  label: "More",
  items: [
    { label: "Edit", glyph: glyph("IconPencil"), onSelect: () => (last.value = `Edit ${name}`) },
    { label: "Delete", glyph: glyph("IconTrash"), onSelect: () => (last.value = `Delete ${name}`) },
  ],
});
</script>

<template>
  <div style="display: grid; gap: 2px; width: 100%; max-width: 720px">
    <ListRow
      v-for="job in STRIP_JOBS"
      :key="job.name"
      :name="job.name"
      :meta="job.meta"
      :status="job.failed ? { tone: 'fail', label: 'Failed' } : undefined"
      :action="run(job.name)"
      :menu="menu(job.name)"
    >
      <template #tile><Glyph name="IconFolder" /></template>
      <template #runs><RunStrip :runs="job.runs" /></template>
    </ListRow>
    <RunLegend stopped />
    <output>Last choice: {{ last }}.</output>
  </div>
</template>
