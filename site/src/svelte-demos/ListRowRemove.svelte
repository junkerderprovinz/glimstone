<script lang="ts">
  import { ListRow, Pill, type ListRowAction, type ListRowMenu } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  const ROWS = [
    { name: "ubuntu-24.04.iso", size: "5.8 GB" },
    { name: "holiday-photos.zip", size: "1.2 GB" },
  ];
  let opened = $state(0);
  let last = $state("nothing yet");
  const pause = (name: string): ListRowAction => ({ label: "Pause", labelKey: "pause", glyph: glyph("IconPause"), onClick: () => (last = `Pause ${name}`) });
  const remove = (name: string): ListRowAction => ({ label: "Delete", labelKey: "delete", onClick: () => (last = `Delete ${name}`) });
  const menu = (name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Copy link", glyph: glyph("IconCopy"), onSelect: () => (last = `Copy link ${name}`) },
      { label: "Open folder", glyph: glyph("IconFolderOpen"), onSelect: () => (last = `Open folder ${name}`) },
    ],
  });
</script>

<div style="display: grid; gap: 2px; width: 100%; max-width: 560px">
  {#each ROWS as r (r.name)}
    {#snippet size()}<Pill class="glim-num">{r.size}</Pill>{/snippet}
    <ListRow name={r.name} onclick={() => opened++} tile={glyph("IconDownload")} badges={size} action={pause(r.name)} remove={remove(r.name)} menu={menu(r.name)} />
  {/each}
  <output>Opened {opened}. Last choice: {last}.</output>
</div>
