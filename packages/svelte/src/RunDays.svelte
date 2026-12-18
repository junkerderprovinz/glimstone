<script lang="ts" module>
  import type { RunEntry, RunsText } from "@glimstone/core";

  export type { RunEntry, RunPart, RunState } from "@glimstone/core";

  export interface RunDaysProps {
    /** The runs newest first. */
    runs: readonly RunEntry[];
    /** Hears the run pressed, to show it in full. */
    onOpen?: (run: RunEntry) => void;
    /** Puts an empty today first while nothing has run yet. Leave it off for a list narrowed by a search, where an empty today says nothing. */
    withToday?: boolean;
    /** `componentText(lang).runs` or the app's own. */
    text?: RunsText;
  }
</script>

<script lang="ts">
  import { RUNS_TEXT, runDayGroups } from "@glimstone/core";
  import { SvelteSet } from "svelte/reactivity";
  import Badge from "./Badge.svelte";
  import { IconExpand } from "./glyphs.js";

  // A history of runs as one list a day under the day's name, newest first. A run
  // that changed something or went wrong has a row of its own, and on a busy day
  // the quiet ones fold into one row that opens on a press.
  let { runs, onOpen, withToday = false, text = RUNS_TEXT }: RunDaysProps = $props();

  const opened = new SvelteSet<string>();
  const now = $derived(new Date());
  const days = $derived(runDayGroups(runs, now, { withToday }).map((day) => ({ ...day, head: text.day(day.date, now) })));

  function toggle(key: string) {
    if (!opened.delete(key)) opened.add(key);
  }
</script>

{#snippet row(run: RunEntry)}
  <li>
    <button type="button" class="glim-run-row" onclick={() => onOpen?.(run)}>
      <span class={run.state === "running" ? "glim-run-row-dot glim-live" : "glim-run-row-dot"} data-state={run.state} aria-hidden="true"></span>
      <span class="glim-run-row-name">{run.name}</span>
      <span class="glim-run-row-summary">
        {#if run.failure}
          <span class="glim-run-row-failure">{run.failure}</span>
        {:else}
          {#if run.state === "running"}<Badge tone="active" class="glim-live">{text.running}</Badge>{/if}
          {#if run.state === "stopped"}<Badge tone="neutral">{text.stopped}</Badge>{/if}
          {#if !run.parts?.length && run.state !== "running" && run.state !== "stopped"}<span>{text.unchanged}</span>{/if}
          {#each run.parts ?? [] as part, i (part.text)}
            <span class="glim-run-part">{#if i > 0}<span aria-hidden="true">{"· "}</span>{/if}<span class={part.warn ? "glim-run-part--warn" : undefined}>{part.text}</span></span>
          {/each}
        {/if}
      </span>
      <span class="glim-run-row-took glim-num">{run.took}</span>
      <span class="glim-run-row-time glim-num">{text.clock(new Date(run.started))}</span>
    </button>
  </li>
{/snippet}

<div data-glim="RunDays" class="glim-run-days">
  {#each days as day (day.key)}
    <section class="glim-run-day">
      <h3 class="glim-run-day-head">
        <span class="glim-run-day-name">{day.head.name}</span>
        <span class="glim-run-day-date">{day.head.date}</span>
        {#if day.runs.length > 0}<span class="glim-run-day-total glim-num">{text.runs(day.runs.length)}</span>{/if}
      </h3>
      {#if day.runs.length === 0}
        <p class="glim-run-day-empty">{text.nothingToday}</p>
      {:else}
        <ul class="glim-run-day-list">
          {#each day.shown as run (run.id)}{@render row(run)}{/each}
          {#if day.folds}
            <li>
              <button type="button" class="glim-run-fold" aria-expanded={opened.has(day.key)} onclick={() => toggle(day.key)}>
                <span class="glim-run-fold-dot" aria-hidden="true"></span>
                <span class="glim-run-fold-words">{day.shown.length ? text.moreQuiet(day.quiet.length) : text.allQuiet(day.quiet.length)}</span>
                <span class="glim-run-fold-toggle">{opened.has(day.key) ? text.hide : text.show}{@render IconExpand()}</span>
              </button>
            </li>
            {#if opened.has(day.key)}
              {#each day.quiet as run (run.id)}{@render row(run)}{/each}
            {/if}
          {/if}
        </ul>
      {/if}
    </section>
  {/each}
</div>
