<script lang="ts" module>
  import type { RunsText } from "@glimstone/core";

  export interface RunLegendProps {
    /** Names the grey of a stopped run too, for a list where one of the strips shows one. */
    stopped?: boolean;
    text?: RunsText;
  }
</script>

<script lang="ts">
  import { RUNS_TEXT, runLegendMarks } from "@glimstone/core";

  // What the strip's colours mean, with its order at the far end.
  let { stopped = false, text = RUNS_TEXT }: RunLegendProps = $props();
</script>

<div data-glim="RunLegend" class="glim-run-legend">
  {#each runLegendMarks(stopped) as mark (mark)}
    <span class="glim-run-legend-item"><span class="glim-run-pill" data-mark={mark} aria-hidden="true"></span>{text.marks[mark]}</span>
  {/each}
  <span class="glim-run-legend-order">{text.order}</span>
</div>
