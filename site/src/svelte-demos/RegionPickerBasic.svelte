<script lang="ts">
  import { FieldRow, RegionPicker } from "@glimstone/svelte";
  import { REGION_LANG, REGION_WANTED, regionDate } from "../regionData";

  let region = $state("");
</script>

<div style="display: grid; gap: 12px; width: 100%; max-width: 480px">
  <FieldRow label="Region" hint="How dates, times and numbers are written.">
    <RegionPicker lang={REGION_LANG} wanted={REGION_WANTED} bind:value={region} />
  </FieldRow>
  <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{region || "auto"} {regionDate(region)}</p>
</div>
