<script lang="ts">
  import { Button, ListRow, Window, type ListRowAction, type ListRowMenu } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  const TEXT = { cancel: "Cancel", close: "Close" };
  const still = () => {};

  let open = $state(false);
  const run: ListRowAction = { label: "Run", labelKey: "run", glyph: glyph("IconPlay"), onClick: still };
  const menu: ListRowMenu = {
    label: "More",
    items: [
      { label: "Pause", glyph: glyph("IconPause"), onSelect: still },
      { label: "Edit", glyph: glyph("IconPencil"), onSelect: still },
      { label: "Delete", glyph: glyph("IconTrash"), onSelect: still },
    ],
  };
</script>

<Button label="Show the jobs" labelKey={null} onClick={() => (open = true)} />
{#if open}
  <Window title="Jobs" size="wide" text={TEXT} onClose={() => (open = false)}>
    <div style="display: grid; gap: 2px">
      <ListRow name="nightly-backup" tile={glyph("IconFolder")} action={run} {menu} />
      <ListRow name="weekly-offsite" tile={glyph("IconCloud")} action={run} {menu} />
    </div>
  </Window>
{/if}
