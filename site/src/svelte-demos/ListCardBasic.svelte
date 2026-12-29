<script lang="ts">
  import { Button, FieldRow, FieldRowGroup, GlyphField, ListCard, ListRow, PathField, TextField, Toggle, Window } from "@glimstone/svelte";
  import { FOLDER_WINDOW_TEXT } from "@glimstone/core";
  import { FOLDER_START, browseFolders, makeFolder } from "../folderData";
  import { glyph } from "../svelte/glyph";
  import { FOLDERS, WINDOW_TEXT } from "../pagePartsData";

  // The folders come and go, and the services have none yet.
  let folders = $state.raw(FOLDERS);
  let filter = $state("");
  let name = $state<string | null>(null);
  let path = $state(FOLDER_START);
  let hidden = $state(false);
  let said = $state("Nothing yet");
  const shown = $derived(folders.filter((f) => f.name.includes(filter)));
</script>

<div style="display: grid; gap: 32px; width: 100%; padding-top: 12px">
  <ListCard
    title="Folders"
    hint="Their subfolders are backed up too."
    empty={folders.length === 0}
    emptyTitle="No folders yet"
    art="empty-shares"
    noMatch={shown.length === 0 ? "No folder matches" : undefined}
    onAdd={() => (name = "")}
    addLabel="Add folder"
    hueIndex={0}
  >
    {#snippet search()}<GlyphField glyph={glyph("IconSearch")} label="Filter folders" bind:value={filter} />{/snippet}
    {#each shown as f (f.name)}
      <ListRow name={f.name} tile={glyph("IconFolder")} remove={{ label: "Remove", labelKey: "remove", onClick: () => (folders = folders.filter((x) => x !== f)) }}>
        {#snippet value()}{f.size}{/snippet}
      </ListRow>
    {/each}
  </ListCard>
  <ListCard title="Services" empty emptyTitle="No services yet" hint="Messages go out through a service, such as mail or a chat." art="empty-notify" onAdd={() => (said = "Add")} hueIndex={1}>
    {#snippet actions()}<Button label="Import" labelKey="import" onClick={() => (said = "Import")} />{/snippet}
  </ListCard>
  <output data-hook="said">{said}</output>
  {#if name !== null}
    <Window
      title="Add folder"
      text={WINDOW_TEXT}
      closeOnBackdrop={!name}
      actions={[
        {
          label: "Add",
          labelKey: "add",
          primary: true,
          disabled: !name.trim(),
          onClick: () => {
            folders = [...folders, { name: name!.trim(), size: "0 B" }];
          },
        },
      ]}
      onClose={() => (name = null)}
    >
      <FieldRowGroup>
        <FieldRow label="Name"><TextField width="medium" bind:value={name} /></FieldRow>
        <FieldRow label="Folder"><PathField bind:value={path} folders={{ browse: browseFolders, makeFolder, text: FOLDER_WINDOW_TEXT }} text={{ pick: "Browse" }} /></FieldRow>
        <FieldRow label="Hidden files too"><Toggle bind:checked={hidden} /></FieldRow>
      </FieldRowGroup>
    </Window>
  {/if}
</div>
