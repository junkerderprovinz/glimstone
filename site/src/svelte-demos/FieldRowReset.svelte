<script lang="ts">
  import { Button, FieldRow } from "@glimstone/svelte";

  let reordered = $state(true);
</script>

<div style="width: 100%; max-width: 560px">
  {#if reordered}
    <FieldRow label="Tile order">
      <Button label="Reset" labelKey="reset" onClick={() => (reordered = false)} />
    </FieldRow>
  {/if}
</div>
