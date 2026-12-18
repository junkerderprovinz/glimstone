<script lang="ts">
  import { ListRow, RunLegend, RunStrip, type ListRowAction, type ListRowMenu } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";
  import { STRIP_JOBS } from "../runsData";

  let last = $state("nothing yet");
  const run = (name: string): ListRowAction => ({ label: "Run now", labelKey: null, glyph: glyph("IconPlay"), onClick: () => (last = `Run ${name}`) });
  const menu = (name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Edit", glyph: glyph("IconPencil"), onSelect: () => (last = `Edit ${name}`) },
      { label: "Delete", glyph: glyph("IconTrash"), onSelect: () => (last = `Delete ${name}`) },
    ],
  });
</script>

<div style="display: grid; gap: 2px; width: 100%; max-width: 720px">
  {#each STRIP_JOBS as job (job.name)}
    <ListRow
      name={job.name}
      meta={job.meta}
      tile={glyph("IconFolder")}
      status={job.failed ? { tone: "fail", label: "Failed" } : undefined}
      action={run(job.name)}
      menu={menu(job.name)}
    >
      {#snippet runs()}<RunStrip runs={job.runs} />{/snippet}
    </ListRow>
  {/each}
  <RunLegend stopped />
  <output>Last choice: {last}.</output>
</div>
