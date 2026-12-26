<script lang="ts">
  import { Button, Card, EntryCard, EntryCards, FieldRow, IconButton, TextField } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  let indexers = $state([
    { name: "Public tracker", url: "https://tracker.example.org" },
    { name: "Private tracker", url: "https://private.example.net" },
  ]);
</script>

<div style="display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 520px; padding-top: 12px">
  <Card title="Indexers" hueIndex={2}>
    <p style="margin: 0">Each indexer below is searched for every new download.</p>
    <div>
      <Button label="Add indexer" labelKey={null} glyph={glyph("IconAdd")} onClick={() => indexers.push({ name: `Indexer ${indexers.length + 1}`, url: "" })} />
    </div>
  </Card>
  <EntryCards>
    {#each indexers as x, i (x.name)}
      <EntryCard label={x.name} hueIndex={2}>
        {#snippet end()}<IconButton tip="Remove indexer" glyph={glyph("IconTrash")} onclick={() => indexers.splice(i, 1)} />{/snippet}
        <FieldRow label="Address"><TextField width="grow" mono value={x.url} /></FieldRow>
        <FieldRow label="API key"><TextField width="grow" mono type="password" value="" /></FieldRow>
      </EntryCard>
    {/each}
  </EntryCards>
</div>
