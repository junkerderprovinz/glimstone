<script lang="ts">
  import { InstanceCard, InstanceGroup } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";
  import { PAGE_GROUPS } from "../pagePartsData";
</script>

<div style="display: grid; gap: 32px; width: 100%">
  {#each PAGE_GROUPS as g (g.title)}
    <InstanceGroup title={g.title} hint={g.hint} headed sidebar>
      {#each g.cards as c (c.name)}
        <InstanceCard logo={glyph("IconBolt")} name={c.name} eyebrow={c.eyebrow} />
      {/each}
    </InstanceGroup>
  {/each}
</div>
