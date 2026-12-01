<script lang="ts">
  import { Button, Selector, Window } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  const STATES = [
    { id: "running", label: "Running" },
    { id: "queued", label: "Waiting" },
    { id: "done", label: "Finished" },
  ];

  const TEXT = { cancel: "Cancel", close: "Close" };

  let open = $state(false);
  let shown = $state<string[]>([]);
</script>

<Button label="Filter the jobs" labelKey={null} onClick={() => (open = true)} />
{#if open}
  <Window
    title="Filter the jobs"
    text={TEXT}
    actions={[{ label: "Apply", labelKey: null, glyph: glyph("IconApply"), primary: true }]}
    onClose={() => (open = false)}
  >
    <div style="display: flex; align-items: center; gap: 12px">
      <Selector label="Show" select="many" items={STATES} bind:value={shown} variant="chip" inline />
      <Button label="Clear" labelKey={null} tone="subtle" disabled={shown.length === 0} onClick={() => (shown = [])} />
    </div>
  </Window>
{/if}
