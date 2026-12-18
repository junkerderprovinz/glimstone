<script lang="ts" module>
  import type { RunDayCount, RunsText } from "@glimstone/core";

  export type { RunDayCount } from "@glimstone/core";

  export interface RunsBandProps {
    /** One entry a day, oldest first, up to today. */
    days: readonly RunDayCount[];
    /** When the latest run started, as an ISO time. */
    latest?: string;
    /** `componentText(lang).runs` or the app's own. */
    text?: RunsText;
  }
</script>

<script lang="ts">
  import { RUNS_BAND_HEIGHT, RUNS_TEXT, runsBandView } from "@glimstone/core";

  // A window of runs at a glance, at the top of a history: how many there were,
  // how many failed and when the last one ran, with a column a day where the
  // failures sit on top in red and today stands in a frame of its own.
  let { days, latest, text = RUNS_TEXT }: RunsBandProps = $props();

  const now = $derived(new Date());
  const view = $derived(runsBandView(days, now, text));
  const sub = $derived([view.failed > 0 && text.failedOf(view.failed), latest && text.last(new Date(latest), now)].filter(Boolean).join(" · "));
</script>

<div data-glim="RunsBand" class="glim-runs-band">
  <div class="glim-runs-band-head">
    <div class="glim-runs-band-words">
      <span class="glim-runs-band-title">{text.window(view.runs, days.length)}</span>
      {#if sub}<span class="glim-runs-band-sub">{sub}</span>{/if}
    </div>
    <ul class="glim-runs-band-legend">
      <li data-key="ran">{text.ran}</li>
      <li data-key="failed">{text.failed}</li>
      <li data-key="today">{text.today}</li>
    </ul>
  </div>
  <div class="glim-runs-band-plot">
    <div class="glim-runs-band-chart" style:height="{RUNS_BAND_HEIGHT}px" aria-hidden="true">
      {#each view.columns as c (c.day)}
        <div class="glim-runs-band-day" data-today={c.today ? "" : undefined} data-tip={c.tip}>
          <div class="glim-runs-band-bars">
            {#if c.failed > 0}<div class="glim-runs-band-failed" style:height="{c.failed}px"></div>{/if}
            {#if c.fine > 0}<div class="glim-runs-band-fine" style:height="{c.fine}px"></div>{/if}
            {#if c.runs === 0}<div class="glim-runs-band-none"></div>{/if}
          </div>
        </div>
      {/each}
    </div>
    <div class="glim-runs-band-dates" aria-hidden="true">
      {#each view.columns as c (c.day)}
        <div class="glim-runs-band-date">
          {#if c.label}<span class="glim-runs-band-label" data-align={c.align} data-today={c.today ? "" : undefined}>{c.label}</span>{/if}
        </div>
      {/each}
    </div>
  </div>
</div>
