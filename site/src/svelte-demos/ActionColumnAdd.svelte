<script lang="ts">
  import { ActionColumn, Button, type ColumnEntry } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  let open = $state(false);
  let last = $state("nothing yet");
  let add = $state<HTMLElement | null>(null);

  const pick = (what: string) => () => {
    open = false;
    last = what;
  };
  const entries: ColumnEntry[] = [
    { id: "import", label: "Import a file", glyph: glyph("IconUpload"), onSelect: pick("Import a file") },
    { id: "device", label: "Another device", glyph: glyph("IconPhone"), reason: "No other device is paired yet.", onSelect: pick("Another device") },
    { id: "folder", label: "Folder", glyph: glyph("IconFolder"), attrs: { "data-tour": "folder" }, onSelect: pick("Folder") },
  ];
</script>

<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; width: 100%">
  <span data-last>Last choice: {last}.</span>
  <Button bind:ref={add} label="Add" labelKey="add" glyph={glyph("IconAdd")} tone="accent" aria-haspopup="menu" aria-expanded={open} onClick={() => (open = true)} />
  {#if open}
    <ActionColumn label="Add" {entries} anchor={add} text={{ cancel: "Cancel" }} onClose={() => (open = false)} />
  {/if}
</div>
