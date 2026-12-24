<script setup lang="ts">
import { ref } from "vue";
import { StatusSummary, Toggle, type StatusNeed } from "@glimstone/vue";

const calm = ref(false);
const last = ref("nothing yet");
const needs: StatusNeed[] = [
  { count: 2, label: "conflicts wait for your decision", action: { label: "Resolve", labelKey: null, onClick: () => (last.value = "Resolve") } },
  { count: 1, tone: "fail", label: "failed run in Documents, 23:30", action: { label: "Show run", labelKey: null, onClick: () => (last.value = "Show run") } },
  { count: 0, label: "anomalies to look at", action: { label: "Review", labelKey: null, onClick: () => (last.value = "Review") } },
];
</script>

<template>
  <div style="display: grid; gap: 16px; width: 100%; max-width: 560px">
    <Toggle v-model="calm" label="All good" />
    <StatusSummary v-if="calm" tone="ok" title="All is well" detail="Last run 23:30, next run 00:00. Nothing waits for you." />
    <StatusSummary v-else tone="warn" title="Documents needs a look" detail="Two runs in a row could not copy every file. Next run at 00:00." :action="{ label: 'All jobs', labelKey: null, onClick: () => (last = 'All jobs') }" :needs="needs" />
    <output>Last choice: {{ last }}.</output>
  </div>
</template>
