<script lang="ts">
  import { addToast, pauseToast, removeToast, resumeToast, type ToastEntry } from "@glimstone/core";
  import { Card, ListRow, ToastViewport, useConfirm } from "@glimstone/svelte";
  import { glyph } from "../../svelte/glyph";

  const SNAPSHOTS = ["14 October", "21 October", "28 October"];
  const SIZES: Record<string, string> = { "14 October": "38.2", "21 October": "38.9", "28 October": "41.5" };

  // Deleting asks first, and the toast that reports it can take it back.
  const ask = useConfirm({ title: "Delete snapshot", cancel: "Cancel", confirm: "Delete" });
  let snapshots = $state.raw(SNAPSHOTS);
  let toasts = $state.raw<ToastEntry[]>([]);
  let next = 0;

  $effect(() => {
    const tick = setInterval(() => (toasts = toasts.filter((t) => t.expiresAt === null || t.expiresAt > Date.now())), 250);
    return () => clearInterval(tick);
  });

  async function remove(day: string) {
    if (!(await ask.confirm(`Delete the snapshot from ${day}? The archive on the target stays.`, { confirmLabelKey: "delete" }))) return;
    snapshots = snapshots.filter((d) => d !== day);
    const toast = {
      id: String(next++),
      message: `Snapshot from ${day} deleted`,
      severity: "success" as const,
      action: { label: "Undo", onClick: () => (snapshots = SNAPSHOTS.filter((d) => d === day || snapshots.includes(d))) },
    };
    toasts = addToast(toasts, toast, Date.now());
  }
  const archive = glyph("IconArchive");
  const trash = glyph("IconTrash");
  const folder = glyph("IconFolderOpen");
</script>

<div style="width: 100%; max-width: 560px; padding-top: 12px">
  <Card title="Snapshots">
    <div style="display: grid; gap: 2px">
      {#each snapshots as day (day)}
        {#snippet value()}{SIZES[day]}{"\u202f"}<small>GB</small>{/snippet}
        <ListRow
          name={day}
          tile={archive}
          {value}
          menu={{
            label: "More",
            items: [
              { label: "Show files", glyph: folder, onSelect: () => {} },
              { label: "Delete", glyph: trash, onSelect: () => remove(day) },
            ],
          }}
        />
      {/each}
    </div>
  </Card>
  <ask.confirmDialog />
  <ToastViewport
    {toasts}
    dismissLabel="Dismiss"
    onDismiss={(id) => (toasts = removeToast(toasts, id))}
    onMouseEnter={(id) => (toasts = pauseToast(toasts, id, Date.now()))}
    onMouseLeave={(id) => (toasts = resumeToast(toasts, id, Date.now()))}
    onFocus={(id) => (toasts = pauseToast(toasts, id, Date.now()))}
    onBlur={(id) => (toasts = resumeToast(toasts, id, Date.now()))}
  />
</div>
