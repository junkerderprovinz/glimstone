<script setup lang="ts">
import { onUnmounted, ref, shallowRef } from "vue";
import { addToast, pauseToast, removeToast, resumeToast, type ToastEntry } from "@glimstone/core";
import { Card, ListRow, ToastViewport, useConfirm, type ListRowMenu } from "@glimstone/vue";
import { glyph, Glyph } from "../../vue/glyph";

const SNAPSHOTS = ["14 October", "21 October", "28 October"];
const SIZES: Record<string, string> = { "14 October": "38.2", "21 October": "38.9", "28 October": "41.5" };

// Deleting asks first, and the toast that reports it can take it back.
const { confirm, ConfirmHost } = useConfirm({ title: "Delete snapshot", cancel: "Cancel", confirm: "Delete" });
const snapshots = ref(SNAPSHOTS);
const toasts = shallowRef<ToastEntry[]>([]);
let next = 0;

const tick = setInterval(() => (toasts.value = toasts.value.filter((t) => t.expiresAt === null || t.expiresAt > Date.now())), 250);
onUnmounted(() => clearInterval(tick));

async function remove(day: string) {
  if (!(await confirm(`Delete the snapshot from ${day}? The archive on the target stays.`, { confirmLabelKey: "delete" }))) return;
  snapshots.value = snapshots.value.filter((d) => d !== day);
  const toast = {
    id: String(next++),
    message: `Snapshot from ${day} deleted`,
    severity: "success" as const,
    action: { label: "Undo", onClick: () => (snapshots.value = SNAPSHOTS.filter((d) => d === day || snapshots.value.includes(d))) },
  };
  toasts.value = addToast(toasts.value, toast, Date.now());
}
const menuOf = (day: string): ListRowMenu => ({
  label: "More",
  items: [
    { label: "Show files", glyph: glyph("IconFolderOpen"), onSelect: () => {} },
    { label: "Delete", glyph: glyph("IconTrash"), onSelect: () => remove(day) },
  ],
});
</script>

<template>
  <div style="width: 100%; max-width: 560px; padding-top: 12px">
    <Card title="Snapshots">
      <div style="display: grid; gap: 2px">
        <ListRow v-for="day in snapshots" :key="day" :name="day" :menu="menuOf(day)">
          <template #tile><Glyph name="IconArchive" /></template>
          <template #value>{{ SIZES[day] }}&#x202f;<small>GB</small></template>
        </ListRow>
      </div>
    </Card>
    <ConfirmHost />
    <ToastViewport
      :toasts="toasts"
      dismiss-label="Dismiss"
      @dismiss="(id: string) => (toasts = removeToast(toasts, id))"
      @mouse-enter="(id: string) => (toasts = pauseToast(toasts, id, Date.now()))"
      @mouse-leave="(id: string) => (toasts = resumeToast(toasts, id, Date.now()))"
      @focus="(id: string) => (toasts = pauseToast(toasts, id, Date.now()))"
      @blur="(id: string) => (toasts = resumeToast(toasts, id, Date.now()))"
    />
  </div>
</template>
