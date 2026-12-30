<script lang="ts">
  import { Button, FieldRow, NumberField, TextField, Toggle, Window, WindowTabs } from "@glimstone/svelte";
  import { SERVER_TAB_HINTS, SERVER_TABS, SERVER_TEXT, type ServerTab } from "../windowTabsData";

  let open = $state(false);
  let tab = $state<ServerTab>("general");
  let failed = $state(true);
</script>

<Button label="Edit server" labelKey="settings" onClick={() => (open = true)} />
{#if open}
  <Window
    title="Tower"
    hint={SERVER_TAB_HINTS[tab]}
    text={SERVER_TEXT}
    actions={[{ label: "Save", labelKey: "save", primary: true }]}
    onClose={() => (open = false)}
  >
    <WindowTabs items={SERVER_TABS} label="Server settings" bind:value={tab}>
      {#if tab === "general"}
        <FieldRow label="Name">
          <TextField value="Tower" />
        </FieldRow>
        <FieldRow label="Address">
          <TextField value="tower.local" mono />
        </FieldRow>
      {:else if tab === "keep"}
        <FieldRow label="Keep for" short>
          <NumberField value={30} min={1} unit="days" />
        </FieldRow>
      {:else}
        <FieldRow label="When a backup fails">
          <Toggle bind:checked={failed} />
        </FieldRow>
      {/if}
    </WindowTabs>
  </Window>
{/if}
