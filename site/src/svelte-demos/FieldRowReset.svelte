<script lang="ts">
  import { Button, ConfirmButton, FieldRow, TextField } from "@glimstone/svelte";

  let reordered = $state(true);
</script>

<div style="width: 100%; max-width: 560px">
  {#if reordered}
    <FieldRow label="Tile order">
      <Button label="Reset" labelKey="reset" onClick={() => (reordered = false)} />
    </FieldRow>
  {/if}
  <FieldRow label="Share link">
    <TextField width="medium" mono readonly value="https://bottich/s/3f9a" />
    <ConfirmButton label="Revoke" labelKey="remove" question="Really revoke it?" onConfirm={() => {}} />
  </FieldRow>
</div>
