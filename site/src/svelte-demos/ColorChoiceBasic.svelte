<script lang="ts">
  import { ColorChoice, FieldRow } from "@glimstone/svelte";

  let line = $state<string | undefined>();
</script>

<div style="display: grid; gap: 12px; width: 100%; max-width: 480px">
  <FieldRow label="Download line">
    <ColorChoice defaultValue="#1d99f3" value={line} onChange={(next) => (line = next)} />
  </FieldRow>
  <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{line ?? "default"}</p>
</div>
