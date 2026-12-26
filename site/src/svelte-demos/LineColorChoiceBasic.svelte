<script lang="ts">
  import { LineColorChoice } from "@glimstone/svelte";

  let line = $state<string | undefined>();
</script>

<div style="display: grid; gap: 12px">
  <LineColorChoice label="Download line" defaultValue="#20c997" value={line} onChange={(next) => (line = next)} />
  <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{line ?? "default"}</p>
</div>
