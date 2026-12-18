<script setup lang="ts">
import { computed, ref } from "vue";
import { RunDays, Toggle, type RunEntry } from "@glimstone/vue";
import { dayRuns } from "../runsData";

const empty = ref(false);
const opened = ref({ id: "", times: 0 });
const runs = computed(() => {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return dayRuns(now).filter((run) => !empty.value || new Date(run.started) < midnight);
});
function open(run: RunEntry) {
  opened.value = { id: run.id, times: opened.value.id === run.id ? opened.value.times + 1 : 1 };
}
</script>

<template>
  <div style="display: grid; gap: 16px; width: 100%; max-width: 720px">
    <Toggle v-model="empty" label="Nothing today" />
    <RunDays :runs="runs" with-today :on-open="open" />
    <output>{{ opened.times ? `Opened ${opened.id}, ${opened.times} ${opened.times === 1 ? "time" : "times"}.` : "Opened nothing yet." }}</output>
  </div>
</template>
