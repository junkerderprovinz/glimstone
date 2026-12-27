<script lang="ts">
  import { Button, Checkbox, Window } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";
  import { backupPicture, PICTURE_HINT, PICTURE_SUB, PICTURE_TEXT, PICTURE_TITLE } from "../windowPictureData";

  let open = $state(false);
  let quiet = $state(false);
  const actions = [{ label: "Delete", labelKey: "delete", glyph: glyph("IconTrash"), primary: true }];
</script>

<Button label="Delete the backup" labelKey="delete" onClick={() => (open = true)} />
{#if open}
  <Window title={PICTURE_TITLE} sub={PICTURE_SUB} hint={PICTURE_HINT} text={PICTURE_TEXT} {actions} onClose={() => (open = false)}>
    {#snippet picture()}<span>{@html backupPicture}</span>{/snippet}
    {#snippet start()}<Checkbox label="Don't ask again" checked={quiet} onChange={(v: boolean) => (quiet = v)} />{/snippet}
  </Window>
{/if}
