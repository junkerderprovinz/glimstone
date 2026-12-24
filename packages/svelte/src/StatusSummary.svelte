<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { StatusNeed as CoreStatusNeed, StatusSummaryTone, StatusTile as CoreStatusTile } from "@glimstone/core";

  export type { StatusSummaryTone } from "@glimstone/core";
  export type StatusNeed = CoreStatusNeed<Snippet>;
  export type StatusTile = CoreStatusTile<Snippet>;

  export interface StatusSummaryProps {
    /** How things stand. A summary that says `ok` while something waits shows the warning's mark. */
    tone: StatusSummaryTone;
    /** The one sentence, such as "Documents needs a look" or "All is well". */
    title: string;
    /** A quiet line under it, such as when the last run was and when the next one is. */
    detail?: string;
    /** The one place that holds everything the sentence is about, such as the Instances page, as a quiet button at its end. */
    action?: StatusNeed["action"];
    /** What waits for the person. A count of zero is left out, and with none the sentence stands alone. */
    needs?: StatusNeed[];
    /** Draws the summary as one card with a large tile for each need beside the sentence, for an overview whose few counts are its point. */
    tiles?: boolean;
    /** The tiles that stand while nothing waits, such as how many jobs are in order and when the last run ended. */
    calm?: StatusTile[];
    class?: string;
  }
</script>

<script lang="ts">
  import { statusSummaryView } from "@glimstone/core";
  import Button from "./Button.svelte";
  import MarkSvg from "./MarkSvg.svelte";
  import { IconForward } from "./glyphs.js";

  // The state of things at the top of an overview: one sentence with its mark,
  // and under it only what wants something from the person, each count with its
  // action (rule 33). It takes the place of a grid of tiles that count zeros.
  // With `tiles` it is one card, and each count that wants something is a large
  // tile beside the sentence.
  let { tone, title, detail, action, needs, tiles = false, calm, class: className }: StatusSummaryProps = $props();

  const view = $derived(statusSummaryView(tone, needs, calm));
</script>

{#snippet line()}
  <div class="glim-status-summary-line">
    <span class="glim-status-summary-mark" aria-hidden="true"><MarkSvg mark={view.mark} /></span>
    <div>
      <p class="glim-status-summary-title">{title}</p>
      {#if detail}<p class="glim-status-summary-detail">{detail}</p>{/if}
    </div>
    {#if action}<Button tone="subtle" label={action.label} labelKey={action.labelKey} glyph={action.glyph} disabled={action.disabled} title={action.tip} onClick={action.onClick} />{/if}
  </div>
{/snippet}

{#snippet tileBody(tile: (typeof view.tiles)[number])}
  <span class="glim-status-tile-figure glim-num">{tile.figure}</span><span class="glim-status-tile-label">{tile.label}</span
  >{#if tile.action}<span class="glim-status-tile-action">{tile.action.label}{@render IconForward()}</span
    >{:else if tile.note}<span class="glim-status-tile-note">{tile.note}</span>{/if}
{/snippet}

{#if tiles}
  <div data-glim="StatusSummary" data-tone={view.tone} class={["glim-status-summary glim-status-summary--tiles glim-card", className].filter(Boolean).join(" ")}>
    <div class="glim-status-summary-body">
      {@render line()}
      {#if view.tiles.length > 0}
        <ul class="glim-status-summary-tiles">
          {#each view.tiles as tile (tile.label)}
            <li>
              {#if tile.action}
                {@const action = tile.action}
                <button type="button" class="glim-status-tile" data-tone={tile.tone} disabled={action.disabled} onclick={() => action.onClick()}>{@render tileBody(tile)}</button>
              {:else}
                <div class="glim-status-tile" data-tone={tile.tone}>{@render tileBody(tile)}</div>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </div>
{:else}
  <div data-glim="StatusSummary" data-tone={view.tone} class={className ? `glim-status-summary ${className}` : "glim-status-summary"}>
    {@render line()}
    {#if view.needs.length > 0}
      <ul class="glim-card glim-status-summary-needs">
        {#each view.needs as need (need.label)}
          <!-- The whole row leads there. The button is its stop for the keyboard, and a press on it reaches the row. -->
          <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
          <li class="glim-status-summary-need" onclick={() => need.action.disabled || need.action.onClick()}>
            <span class="glim-status-summary-count glim-num" data-tone={need.tone}>{need.count}</span>
            <span class="glim-status-summary-label">{need.label}</span>
            <Button tone="subtle" label={need.action.label} labelKey={need.action.labelKey} glyph={need.action.glyph} disabled={need.action.disabled} />
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}
