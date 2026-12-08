<script lang="ts">
  import { AccentChoice } from "@glimstone/svelte";

  let accent = $state<string | undefined>();
</script>

<div style="display: grid; gap: 12px">
  <AccentChoice label="Accent" value={accent} onChange={(next) => (accent = next)} />
  <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{accent ?? "default"}</p>
</div>
