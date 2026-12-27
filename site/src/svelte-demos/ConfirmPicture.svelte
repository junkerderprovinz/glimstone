<script lang="ts">
  import { Button, useConfirm } from "@glimstone/svelte";
  import { backupPicture } from "../windowPictureData";

  const ask = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });
  const remove = () =>
    ask.confirm("Delete the snapshot from 14 October? The archive on the target stays.", {
      confirmLabel: "Delete",
      confirmLabelKey: "delete",
      confirmAsk: { verb: "delete" },
      picture,
    });
</script>

{#snippet picture()}<span>{@html backupPicture}</span>{/snippet}
<Button label="Delete with a picture" labelKey="delete" onClick={() => void remove()} />
<ask.confirmDialog />
