<script lang="ts">
  import { Button, ConfirmButton } from "@glimstone/svelte";

  let gone = $state(false);
  const row = "display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 460px";
</script>

{#if gone}
  <div style={row}>
    <span role="note">The snapshot is deleted.</span>
    <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => (gone = false)} />
  </div>
{:else}
  <div style={row}>
    <span>Snapshot of 1 December</span>
    <ConfirmButton label="Delete" labelKey="delete" fit onConfirm={() => (gone = true)} />
  </div>
{/if}
