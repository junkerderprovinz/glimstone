<script lang="ts" module>
  import type { RunMark, RunsText } from "@glimstone/core";

  export type { RunMark } from "@glimstone/core";

  export interface RunStripProps {
    /** The runs newest first, as a history lists them. The strip shows the last ten. */
    runs: readonly RunMark[];
    /** `componentText(lang).runs` or the app's own. */
    text?: RunsText;
  }
</script>

<script lang="ts">
  import { RUNS_TEXT, runStripMarks } from "@glimstone/core";

  // The last ten runs of a job or a backup as a row of pills, oldest on the left,
  // which stands just before the More button of the item's row (ListRow's
  // `runs`). One image for a screen reader, named by what it counts.
  let { runs, text = RUNS_TEXT }: RunStripProps = $props();

  const marks = $derived(runStripMarks(runs));
</script>

<span data-glim="RunStrip" role="img" aria-label={text.strip(marks)} class="glim-run-strip">
  {#each marks as mark, i (i)}<span class="glim-run-pill" data-mark={mark}></span>{/each}
</span>
