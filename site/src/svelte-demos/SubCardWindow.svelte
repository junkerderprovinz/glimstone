<script lang="ts">
  import { Button, EntryCard, EntryCards, FieldRow, SubCard, TextField, Toggle, Window } from "@glimstone/svelte";
  import { DESTINATIONS, WINDOW_TEXT } from "../pagePartsData";

  let open = $state(false);
  let nightly = $state(true);
</script>

<Button label="Set up the backup" labelKey={null} onClick={() => (open = true)} />
{#if open}
  <Window title="Backup" text={WINDOW_TEXT} actions={[{ label: "Save", labelKey: "save", primary: true }]} onClose={() => (open = false)}>
    <SubCard title="Schedule" hint="A run missed while the server was off starts once it is back.">
      <FieldRow label="Every night"><Toggle label="Every night" hideLabel bind:checked={nightly} /></FieldRow>
    </SubCard>
    <SubCard title="Destinations">
      <EntryCards>
        {#each DESTINATIONS as d (d.name)}
          <EntryCard label={d.name}>
            {#snippet end()}<Button label="Test" labelKey="test" tone="subtle" />{/snippet}
            <FieldRow label="Folder"><TextField width="grow" mono value={d.path} /></FieldRow>
          </EntryCard>
        {/each}
      </EntryCards>
    </SubCard>
  </Window>
{/if}
