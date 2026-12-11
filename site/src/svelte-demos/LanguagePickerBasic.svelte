<script lang="ts">
  import { FieldRow, LanguagePicker, RegionPicker } from "@glimstone/svelte";
  import { REGION_LANG, REGION_WANTED } from "../regionData";

  let language = $state("en");
  let region = $state("");
</script>

<div style="display: grid; gap: 12px; width: 100%; max-width: 480px">
  <FieldRow label="Language">
    <LanguagePicker bind:value={language} width="hug" />
  </FieldRow>
  <FieldRow label="Region" hint="How dates, times and numbers are written.">
    <RegionPicker lang={REGION_LANG} wanted={REGION_WANTED} bind:value={region} width="hug" />
  </FieldRow>
  <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{language}</p>
</div>
