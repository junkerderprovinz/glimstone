<script setup lang="ts">
import { RUNS_TEXT, runLegendMarks, type RunsText } from "@glimstone/core";

// What the strip's colours mean, with its order at the far end.
withDefaults(
  defineProps<{
    /** Names the grey of a stopped run too, for a list where one of the strips shows one. */
    stopped?: boolean;
    text?: RunsText;
  }>(),
  { stopped: false, text: () => RUNS_TEXT },
);
</script>

<template>
  <div data-glim="RunLegend" class="glim-run-legend">
    <span v-for="mark in runLegendMarks(stopped)" :key="mark" class="glim-run-legend-item">
      <span class="glim-run-pill" :data-mark="mark" aria-hidden="true" />
      {{ text.marks[mark] }}
    </span>
    <span class="glim-run-legend-order">{{ text.order }}</span>
  </div>
</template>
