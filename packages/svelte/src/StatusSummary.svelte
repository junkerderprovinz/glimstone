<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { StatusNeed as CoreStatusNeed, StatusSummaryTone } from "@glimstone/core";

  export type { StatusSummaryTone } from "@glimstone/core";
  export type StatusNeed = CoreStatusNeed<Snippet>;

  export interface StatusSummaryProps {
    /** How things stand. A summary that says `ok` while something waits shows the warning's mark. */
    tone: StatusSummaryTone;
    /** The one sentence, such as "Documents needs a look" or "All is well". */
    title: string;
    /** A quiet line under it, such as when the last run was and when the next one is. */
    detail?: string;
    /** What waits for the person. A count of zero is left out, and with none the sentence stands alone. */
    needs?: StatusNeed[];
    class?: string;
  }
</script>

<script lang="ts">
  import { statusSummaryView } from "@glimstone/core";
  import Button from "./Button.svelte";
  import MarkSvg from "./MarkSvg.svelte";

  // The state of things at the top of an overview: one sentence with its mark,
  // and under it only what wants something from the person, each count with its
  // action (rule 33). It takes the place of a grid of tiles that count zeros.
  let { tone, title, detail, needs, class: className }: StatusSummaryProps = $props();

  const view = $derived(statusSummaryView(tone, needs));
</script>

<div data-glim="StatusSummary" data-tone={view.tone} class={className ? `glim-status-summary ${className}` : "glim-status-summary"}>
  <div class="glim-status-summary-line">
    <span class="glim-status-summary-mark" aria-hidden="true"><MarkSvg mark={view.mark} /></span>
    <div>
      <p class="glim-status-summary-title">{title}</p>
      {#if detail}<p class="glim-status-summary-detail">{detail}</p>{/if}
    </div>
  </div>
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
