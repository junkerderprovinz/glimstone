<script lang="ts">
  import { ToneChoice } from "@glimstone/svelte";

  let tone = $state<string | undefined>();
</script>

<div style="display: grid; gap: 12px">
  <ToneChoice label="Ground tone" value={tone} onChange={(next) => (tone = next)} />
  <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{tone ?? "accent"}</p>
</div>
