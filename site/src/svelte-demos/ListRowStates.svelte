<script lang="ts">
  import { ListRow, Pill, type ListRowAction } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  let last = $state("nothing yet");
  const running: ListRowAction = { label: "Run now", labelKey: "run", glyph: glyph("IconPlay"), disabled: true, tip: "It is running already.", onClick: () => (last = "Run now") };
  const run: ListRowAction = { label: "Run now", labelKey: "run", glyph: glyph("IconPlay"), tip: "Copies the new photos now, outside the schedule.", onClick: () => (last = "Run now") };
</script>

{#snippet size()}<Pill class="glim-num">18 GB</Pill>{/snippet}

<div style="display: grid; gap: 2px; width: 100%; max-width: 560px">
  <ListRow name="photos-sync" tile={glyph("IconCloud")} status={{ tone: "active", label: "Running" }} action={running} />
  <ListRow name="camera-roll" tile={glyph("IconFolder")} badges={size} status={{ tone: "idle", label: "Away", tip: "The drive is not connected." }} action={run} />
  <output>Last choice: {last}.</output>
</div>
