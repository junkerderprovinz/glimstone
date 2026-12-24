<script lang="ts">
  import { Button, Toggle, useConfirm, Window } from "@glimstone/svelte";

  const TEXT = { cancel: "Cancel", close: "Close" };
  const work = () => new Promise<void>((done) => setTimeout(done, 900));
  const ask = useConfirm({ title: "Overwrite", cancel: "Cancel", confirm: "Overwrite" });
  let open = $state(false);
  let said = $state("The location holds 3 backups.");
  let settings = $state(false);

  function overwrite() {
    settings = false;
    void ask.confirm("Overwrite the copy on the target?", {
      confirmAsk: { verb: "overwrite" },
      extra: alsoSettings,
      run: async () => {
        await work();
        said = settings ? "The copy and its settings are overwritten." : "The copy is overwritten.";
      },
    });
  }
  async function empty() {
    await work();
    said = "The location is empty.";
    return false as const;
  }
</script>

<!-- The switch the answer needs, handed to the dialog as a snippet. -->
{#snippet alsoSettings()}
  <Toggle label="Also overwrite its settings" bind:checked={settings} />
{/snippet}

<Button label="Edit location" labelKey={null} onClick={() => (open = true)} />
{#if open}
  <Window
    title="Edit location"
    text={TEXT}
    actions={[
      { label: "Delete", labelKey: "delete", ask: { question: "Really delete the location?" }, onClick: work },
      { label: "Empty", labelKey: "remove", ask: { question: "Really delete all 3 backups?" }, onClick: empty },
      { label: "Save", labelKey: "save", primary: true },
    ]}
    onClose={() => (open = false)}
  >
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px">
      <span role="note">{said}</span>
      <Button label="Overwrite the copy" labelKey={null} onClick={overwrite} />
    </div>
  </Window>
{/if}
<ask.confirmDialog />
