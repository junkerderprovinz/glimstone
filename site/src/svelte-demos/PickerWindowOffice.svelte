<script lang="ts">
  import { Button, PickerWindow } from "@glimstone/svelte";
  import { OFFICE_ITEMS, OFFICE_TEXT, officeLine } from "../officeData";

  let open = $state(false);
  let picked = $state<string | null>(null);
</script>

<div style="display: flex; align-items: center; gap: 12px">
  <Button label="Choose a suite" labelKey="add" onClick={() => (open = true)} />
  <output>{officeLine(picked)}</output>
  {#if open}
    <PickerWindow
      title="Choose an office suite"
      items={OFFICE_ITEMS}
      text={OFFICE_TEXT}
      search={false}
      onPick={(id) => {
        open = false;
        picked = id;
      }}
      onClose={() => (open = false)}
    />
  {/if}
</div>
