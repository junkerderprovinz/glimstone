<script lang="ts">
  import { Button, PickerWindow } from "@glimstone/svelte";
  import { VPN_TEXT, vpnLine, vpnPicker } from "../vpnData";
  import { glyph } from "../svelte/glyph";

  const { items, groups } = vpnPicker(glyph);

  let open = $state(false);
  let picked = $state<string | null>(null);
</script>

<div style="display: flex; align-items: center; gap: 12px">
  <Button label="Add a VPN" labelKey="add" onClick={() => (open = true)} />
  <output>{vpnLine(picked)}</output>
  {#if open}
    <PickerWindow
      search
      title="Add a VPN"
      hint="Only downloads go through it. Everything else keeps your own connection."
      {items}
      {groups}
      text={VPN_TEXT}
      onPick={(id) => {
        open = false;
        picked = id;
      }}
      onClose={() => (open = false)}
    />
  {/if}
</div>
