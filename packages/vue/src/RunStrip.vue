<script setup lang="ts">
import { computed } from "vue";
import { RUNS_TEXT, runStripMarks, type RunMark, type RunsText } from "@glimstone/core";

// The last ten runs of a job or a backup as a row of pills, oldest on the left,
// which stands just before the More button of the item's row (ListRow's slot
// `runs`). One image for a screen reader, named by what it counts.
const props = withDefaults(
  defineProps<{
    /** The runs newest first, as a history lists them. The strip shows the last ten. */
    runs: readonly RunMark[];
    /** `componentText(lang).runs` or the app's own. */
    text?: RunsText;
  }>(),
  { text: () => RUNS_TEXT },
);
const marks = computed(() => runStripMarks(props.runs));
</script>

<template>
  <span data-glim="RunStrip" role="img" :aria-label="text.strip(marks)" class="glim-run-strip">
    <span v-for="(mark, i) in marks" :key="i" class="glim-run-pill" :data-mark="mark" />
  </span>
</template>
