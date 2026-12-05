<script lang="ts">
  import { HueChoice } from "@glimstone/svelte";

  let colour = $state<string | undefined>();
</script>

<div style="display: grid; gap: 12px">
  <HueChoice label="Colour" value={colour} onChange={(next) => (colour = next)} />
  <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{colour ?? "none"}</p>
</div>
