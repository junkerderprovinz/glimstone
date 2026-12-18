<script setup lang="ts">
import { computed } from "vue";
import { RUNS_BAND_HEIGHT, RUNS_TEXT, runsBandView, type RunDayCount, type RunsText } from "@glimstone/core";

// A window of runs at a glance, at the top of a history: how many there were,
// how many failed and when the last one ran, with a column a day where the
// failures sit on top in red and today stands in a frame of its own.
const props = withDefaults(
  defineProps<{
    /** One entry a day, oldest first, up to today. */
    days: readonly RunDayCount[];
    /** When the latest run started, as an ISO time. */
    latest?: string;
    /** `componentText(lang).runs` or the app's own. */
    text?: RunsText;
  }>(),
  { text: () => RUNS_TEXT },
);
const band = computed(() => {
  const now = new Date();
  const view = runsBandView(props.days, now, props.text);
  const sub = [view.failed > 0 && props.text.failedOf(view.failed), props.latest && props.text.last(new Date(props.latest), now)].filter(Boolean).join(" · ");
  return { view, sub };
});
</script>

<template>
  <div data-glim="RunsBand" class="glim-runs-band">
    <div class="glim-runs-band-head">
      <div class="glim-runs-band-words">
        <span class="glim-runs-band-title">{{ text.window(band.view.runs, days.length) }}</span>
        <span v-if="band.sub" class="glim-runs-band-sub">{{ band.sub }}</span>
      </div>
      <ul class="glim-runs-band-legend">
        <li data-key="ran">{{ text.ran }}</li>
        <li data-key="failed">{{ text.failed }}</li>
        <li data-key="today">{{ text.today }}</li>
      </ul>
    </div>
    <div class="glim-runs-band-plot">
      <div class="glim-runs-band-chart" :style="{ height: `${RUNS_BAND_HEIGHT}px` }" aria-hidden="true">
        <div v-for="c in band.view.columns" :key="c.day" class="glim-runs-band-day" :data-today="c.today ? '' : undefined" :data-tip="c.tip">
          <div class="glim-runs-band-bars">
            <div v-if="c.failed > 0" class="glim-runs-band-failed" :style="{ height: `${c.failed}px` }" />
            <div v-if="c.fine > 0" class="glim-runs-band-fine" :style="{ height: `${c.fine}px` }" />
            <div v-if="c.runs === 0" class="glim-runs-band-none" />
          </div>
        </div>
      </div>
      <div class="glim-runs-band-dates" aria-hidden="true">
        <div v-for="c in band.view.columns" :key="c.day" class="glim-runs-band-date">
          <span v-if="c.label" class="glim-runs-band-label" :data-align="c.align" :data-today="c.today ? '' : undefined">{{ c.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
