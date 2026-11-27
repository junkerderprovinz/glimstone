<script lang="ts">
  import { Button, Card, EmptyState, ListRow, SkeletonRow, TextField } from "@glimstone/svelte";
  import { glyph } from "../../svelte/glyph";

  interface Backup {
    name: string;
    size: string;
    failed?: boolean;
  }

  let backups = $state.raw<Backup[]>([
    { name: "appdata", size: "2.4 GB" },
    { name: "photos", size: "212 GB" },
    { name: "documents", size: "880 MB", failed: true },
  ]);
  let filter = $state("");
  let loading = $state(true);
  let added = 0;
  const shown = $derived(backups.filter((b) => b.name.includes(filter.trim().toLowerCase())));

  $effect(() => {
    const done = setTimeout(() => (loading = false), 900);
    return () => clearTimeout(done);
  });

  function add() {
    added++;
    backups = [...backups, { name: `backup-${added}`, size: "0 B" }];
    filter = "";
  }
  const archive = glyph("IconArchive");
  const trash = glyph("IconTrash");
  const folder = glyph("IconFolderOpen");
</script>

{#snippet clear()}
  <Button label="Clear the filter" labelKey={null} glyph={glyph("IconClose")} onClick={() => (filter = "")} />
{/snippet}

<div style="display: grid; gap: 28px; width: 100%; max-width: 640px">
  <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
    <TextField label="Filter" placeholder="Filter by name" width="grow" bind:value={filter} />
    <Button label="Add a backup" labelKey="add" tone="accent" size="key" onClick={add} />
  </div>
  <Card title="Backups">
    {#if loading}
      <div role="group" aria-label="Backups" aria-busy="true">
        <SkeletonRow badge={false} value actions={1} />
        <SkeletonRow badge={false} value actions={1} />
        <SkeletonRow badge={false} value actions={1} />
      </div>
    {:else if shown.length}
      <div style="display: grid; gap: 2px">
        {#each shown as b (b.name)}
          {#snippet value()}{b.size.split(" ")[0]}{"\u202f"}<small>{b.size.split(" ")[1]}</small>{/snippet}
          <ListRow
            name={b.name}
            tile={archive}
            status={b.failed ? { tone: "fail", label: "Failed" } : undefined}
            {value}
            menu={{
              label: "More",
              items: [
                { label: "Show files", glyph: folder, onSelect: () => {} },
                { label: "Delete", glyph: trash, onSelect: () => (backups = backups.filter((x) => x !== b)) },
              ],
            }}
          />
        {/each}
      </div>
    {:else if backups.length}
      <EmptyState nested glyph={glyph("IconFilter")} title="No backups match the filter" action={clear} />
    {:else}
      <EmptyState nested glyph={archive} title="No backups yet" hint="Add one, and the first run starts tonight." />
    {/if}
  </Card>
</div>
