<script lang="ts">
  import { Button, ListRow, useConfirm } from "@glimstone/svelte";
  import { LOST_FILES } from "../confirmData";

  const ask = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });

  function replace() {
    void ask.confirm("Replace 3 files? The copies in the target folder are newer.", {
      confirmLabel: "Replace",
      confirmAsk: { question: "Really replace?" },
      size: "large",
      extra: files,
    });
  }
</script>

{#snippet files()}
  {#each LOST_FILES as f (f.name)}
    <ListRow name={f.name} meta={f.meta} mono />
  {/each}
{/snippet}

<Button label="Replace files" labelKey={null} onClick={replace} />
<ask.confirmDialog />
