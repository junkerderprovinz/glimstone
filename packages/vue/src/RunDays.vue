<script setup lang="ts">
import { computed, ref } from "vue";
import { RUNS_TEXT, runDayGroups, type RunEntry, type RunsText } from "@glimstone/core";
import Badge from "./Badge.vue";
import { IconExpand } from "./glyphs";

// A history of runs as one list a day under the day's name, newest first. A run
// that changed something or went wrong has a row of its own, and on a busy day
// the quiet ones fold into one row that opens on a press.
const props = withDefaults(
  defineProps<{
    /** The runs newest first. */
    runs: readonly RunEntry[];
    /** Hears the run pressed, to show it in full. */
    onOpen?: (run: RunEntry) => void;
    /** Puts an empty today first while nothing has run yet. Leave it off for a list narrowed by a search, where an empty today says nothing. */
    withToday?: boolean;
    /** `componentText(lang).runs` or the app's own. */
    text?: RunsText;
  }>(),
  { withToday: false, text: () => RUNS_TEXT },
);
const opened = ref<ReadonlySet<string>>(new Set());
const days = computed(() => {
  const now = new Date();
  return runDayGroups(props.runs, now, { withToday: props.withToday }).map((day) => ({ ...day, head: props.text.day(day.date, now) }));
});

function toggle(key: string) {
  const next = new Set(opened.value);
  if (!next.delete(key)) next.add(key);
  opened.value = next;
}
// The day's rows in order, with null where the row that folds the quiet runs stands.
function rows(day: (typeof days.value)[number]) {
  if (!day.folds) return day.shown;
  return opened.value.has(day.key) ? [...day.shown, null, ...day.quiet] : [...day.shown, null];
}
</script>

<template>
  <div data-glim="RunDays" class="glim-run-days">
    <section v-for="day in days" :key="day.key" class="glim-run-day">
      <h3 class="glim-run-day-head">
        <span class="glim-run-day-name">{{ day.head.name }}</span>
        <span class="glim-run-day-date">{{ day.head.date }}</span>
        <span v-if="day.runs.length > 0" class="glim-run-day-total glim-num">{{ text.runs(day.runs.length) }}</span>
      </h3>
      <p v-if="day.runs.length === 0" class="glim-run-day-empty">{{ text.nothingToday }}</p>
      <ul v-else class="glim-run-day-list">
        <template v-for="run in rows(day)" :key="run ? run.id : `${day.key}-fold`">
          <li v-if="run">
            <button type="button" class="glim-run-row" @click="onOpen?.(run)">
              <span :class="['glim-run-row-dot', { 'glim-live': run.state === 'running' }]" :data-state="run.state" aria-hidden="true" />
              <span class="glim-run-row-name">{{ run.name }}</span>
              <span class="glim-run-row-summary">
                <span v-if="run.failure" class="glim-run-row-failure">{{ run.failure }}</span>
                <template v-else>
                  <Badge v-if="run.state === 'running'" tone="active" class="glim-live">{{ text.running }}</Badge>
                  <Badge v-if="run.state === 'stopped'" tone="neutral">{{ text.stopped }}</Badge>
                  <span v-if="!run.parts?.length && run.state !== 'running' && run.state !== 'stopped'">{{ text.unchanged }}</span>
                  <span v-for="(part, i) in run.parts" :key="part.text" class="glim-run-part">
                    <span v-if="i > 0" aria-hidden="true">· </span>
                    <span :class="{ 'glim-run-part--warn': part.warn }">{{ part.text }}</span>
                  </span>
                </template>
              </span>
              <span class="glim-run-row-took glim-num">{{ run.took }}</span>
              <span class="glim-run-row-time glim-num">{{ text.clock(new Date(run.started)) }}</span>
            </button>
          </li>
          <li v-else>
            <button type="button" class="glim-run-fold" :aria-expanded="opened.has(day.key)" @click="toggle(day.key)">
              <span class="glim-run-fold-dot" aria-hidden="true" />
              <span class="glim-run-fold-words">{{ day.shown.length ? text.moreQuiet(day.quiet.length) : text.allQuiet(day.quiet.length) }}</span>
              <span class="glim-run-fold-toggle">{{ opened.has(day.key) ? text.hide : text.show }}<IconExpand /></span>
            </button>
          </li>
        </template>
      </ul>
    </section>
  </div>
</template>
