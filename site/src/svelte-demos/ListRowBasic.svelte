<script lang="ts">
  import { ListRow, Pill, type ListRowAction, type ListRowMenu } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  const folder = glyph("IconFolder");
  let opened = $state(0);
  let last = $state("nothing yet");
  const run: ListRowAction = { label: "Run", labelKey: "run", glyph: glyph("IconPlay"), onClick: () => (last = "Run") };
  const menu: ListRowMenu = {
    label: "More",
    items: [
      { label: "Pause", glyph: glyph("IconPause"), onSelect: () => (last = "Pause") },
      { label: "Edit", glyph: glyph("IconPencil"), onSelect: () => (last = "Edit") },
      { label: "Show runs", glyph: glyph("IconLog"), onSelect: () => (last = "Show runs") },
      { label: "Delete", glyph: glyph("IconTrash"), onSelect: () => (last = "Delete") },
    ],
  };
</script>

{#snippet nightly()}<Pill class="glim-num">2.4 GB</Pill>{/snippet}
{#snippet season()}<Pill class="glim-num">12 GB</Pill>{/snippet}

<div style="display: grid; gap: 2px; width: 100%; max-width: 560px">
  <ListRow name="nightly-backup" tip="Runs at three in the morning." onclick={() => opened++} tile={folder} badges={nightly} action={run} {menu} />
  <ListRow name="archive-copy" tile={glyph("IconCloud")} status={{ tone: "fail", label: "Failed" }} action={run} {menu} />
  <ListRow name="weekly-offsite" meta="Last run yesterday, 22:00 · next on Sunday" steady tile={glyph("IconCloud")} action={run} {menu} />
  <ListRow
    name="/mnt/user/media/series/a-very-long-name-that-does-not-fit-beside-its-badges-and-its-buttons-in-one-row/season-01"
    mono
    tile={folder}
    badges={season}
    {menu}
  />
  <output>Opened {opened}. Last choice: {last}.</output>
</div>
