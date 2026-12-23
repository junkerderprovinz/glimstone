<script lang="ts">
  import { Card, FieldRow, ListRow, SidebarCard, Toggle } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";
  import { FOLDERS } from "../pagePartsData";

  // Folders has a row of its own, Instances nothing but the switch.
  let folders = $state(true);
  let instances = $state(false);
  let sizes = $state(true);
  let said = $state("Nothing yet");
</script>

<div style="display: grid; gap: 32px; width: 100%; padding-top: 12px">
  <section data-page="folders" style="display: grid; gap: 32px">
    <SidebarCard bind:checked={folders} name="Folders" onOpen={() => (said = "Opened Folders")} hueIndex={0}>
      {#snippet rows()}<FieldRow label="Show sizes"><Toggle bind:checked={sizes} /></FieldRow>{/snippet}
      <Card title="Folders" hueIndex={1}>
        {#each FOLDERS as f (f.name)}<ListRow name={f.name} tile={glyph("IconFolder")}>{#snippet value()}{sizes ? f.size : ""}{/snippet}</ListRow>{/each}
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
