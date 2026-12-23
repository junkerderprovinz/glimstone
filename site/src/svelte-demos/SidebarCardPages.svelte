<script lang="ts">
  import { Card, FieldRow, ListRow, SidebarCard } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";
  import { FOLDERS } from "../pagePartsData";

  // Folders shows its count and a second row, Instances nothing but the switch.
  let folders = $state(true);
  let instances = $state(false);
  let said = $state("Nothing yet");
</script>

<div style="display: grid; gap: 32px; width: 100%; padding-top: 12px">
  <section data-page="folders" style="display: grid; gap: 32px">
    <SidebarCard bind:checked={folders} name="Folders" value={FOLDERS.length} onOpen={() => (said = "Opened Folders")} hueIndex={0}>
      {#snippet rows()}<FieldRow label="Drives" value={2} />{/snippet}
      <Card title="Folders" hueIndex={1}>
        {#each FOLDERS as f (f.name)}<ListRow name={f.name} tile={glyph("IconFolder")}>{#snippet value()}{f.size}{/snippet}</ListRow>{/each}
      </Card>
    </SidebarCard>
  </section>
  <section data-page="instances" style="display: grid; gap: 32px">
    <SidebarCard bind:checked={instances} name="Instances" hint="Adds the page between Folders and Log." onOpen={() => (said = "Opened Instances")} hueIndex={0}>
      <Card title="Instances" hueIndex={1}><ListRow name="Tower" tile={glyph("IconServer")} /></Card>
    </SidebarCard>
  </section>
  <output data-hook="said">{said}</output>
</div>
