<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { dropRows, groupRows, moveRows, reorderList, type ListGroupPlace } from "@glimstone/core";
import { Card, HueChoice, ListGroupHead, Window, type ListRowAction, type ListRowMenu, type WindowAction } from "@glimstone/vue";
import { FOLDED, LIST_GROUPS, LIST_ITEMS, groupName, type DemoGroup, type DemoItem } from "../listGroupData";
import { glyph } from "../vue/glyph";

const items = shallowRef(LIST_ITEMS);
const groups = shallowRef(LIST_GROUPS);
const folded = shallowRef<ReadonlySet<string>>(new Set(FOLDED));
const said = ref("");
const colouring = ref<string>();
const list = shallowRef<HTMLUListElement | null>(null);
const rows = computed(() => groupRows(items.value, groups.value, folded.value));

const shown = computed(() =>
  rows.value.map((row) => {
    if (row.kind === "item") return { kind: "item" as const, key: row.id, id: row.id, grouped: row.group !== "" };
    const group = groups.value.find((g) => g.id === row.group)!;
    const states = items.value.filter((i) => i.group === group.id).map((i) => i.state);
    return { kind: "head" as const, key: `group:${group.id}`, group, states };
  }),
);

function place(places: ListGroupPlace[]) {
  items.value = places.map((p): DemoItem => ({ ...items.value.find((i) => i.id === p.id)!, group: p.group || undefined }));
}
function fold(id: string, to: boolean) {
  const next = new Set(folded.value);
  if (to) next.add(id);
  else next.delete(id);
  folded.value = next;
}

let stop: (() => void) | undefined;
onMounted(() => {
  const ul = list.value!;
  stop = reorderList(ul, {
    items: () => [...ul.children] as HTMLElement[],
    hold: true,
    takes: (held, over) => rows.value[held]?.kind === "item" && rows.value[over]?.kind === "head",
    onMove: (from, to) => {
      const next = moveRows(rows.value, from, to, items.value, groups.value, folded.value);
      place(next.places);
      groups.value = next.groups;
    },
    onDrop: (from, into) => {
      const item = rows.value[from];
      const head = rows.value[into];
      place(dropRows(rows.value, from, into, items.value, groups.value, folded.value));
      if (item?.kind === "item" && head?.kind === "head") said.value = `${item.id} into ${groupName(head.group)}`;
    },
    onRest: (over) => {
      const head = rows.value[over];
      if (head?.kind === "head") fold(head.group, false);
    },
  });
});
onBeforeUnmount(() => stop?.());

function onFold(group: DemoGroup, to: boolean) {
  fold(group.id, to);
  said.value = `${group.name} ${to ? "folded" : "open"}`;
}
const run = (group: DemoGroup): ListRowAction => ({
  label: "Run group",
  labelKey: "run",
  glyph: glyph("IconPlay"),
  onClick: () => (said.value = `Run ${group.name}`),
});
function move(id: string, by: number) {
  const at = groups.value.findIndex((g) => g.id === id);
  if (!groups.value[at + by]) return;
  const next = [...groups.value];
  [next[at], next[at + by]] = [next[at + by]!, next[at]!];
  groups.value = next;
}
const menu = (id: string, name: string): ListRowMenu => ({
  label: "More",
  items: [
    { label: "Colour", glyph: glyph("IconTabLook"), onSelect: () => (colouring.value = id) },
    { label: "Rename", glyph: glyph("IconPencil"), onSelect: () => (said.value = `Rename ${name}`) },
    { label: "Delete group", glyph: glyph("IconTrash"), onSelect: () => (said.value = `Delete ${name}`) },
    { label: "Move up", glyph: glyph("IconMoveUp"), onSelect: () => move(id, -1) },
    { label: "Move down", glyph: glyph("IconMoveDown"), onSelect: () => move(id, 1) },
  ],
});
const CLOSE: WindowAction[] = [{ label: "Close", labelKey: "common.close", glyph: glyph("IconClose"), primary: true, wayOut: true }];
const hue = computed({
  get: () => groups.value.find((g) => g.id === colouring.value)?.hue,
  set: (to) => (groups.value = groups.value.map((g) => (g.id === colouring.value ? { ...g, hue: to } : g))),
});
</script>

<template>
  <div style="display: grid; gap: 12px; width: 100%; max-width: 560px">
    <ul ref="list" class="glim-list-groups">
      <template v-for="row in shown" :key="row.key">
        <li v-if="row.kind === 'item'" :class="{ 'glim-list-group-item': row.grouped }">
          <Card v-if="row.grouped">
            <span style="display: grid; gap: 4px">
              <strong>{{ row.id }}</strong>
              <span style="color: var(--stone-text-sub); font-size: var(--text-subline)">/mnt/user/{{ row.id }}</span>
            </span>
          </Card>
          <Card v-else :title="row.id">
            <span style="color: var(--stone-text-sub); font-size: var(--text-subline)">/mnt/user/{{ row.id }}</span>
          </Card>
        </li>
        <ListGroupHead
          v-else
          :name="row.group.name"
          :items="row.states"
          :folded="folded.has(row.group.id)"
          :hue="row.group.hue"
          :action="run(row.group)"
          :menu="menu(row.group.id, row.group.name)"
          @fold="onFold(row.group, $event)"
        />
      </template>
    </ul>
    <Window v-if="colouring" :title="`Colour of ${groupName(colouring)}`" :text="{ cancel: 'Cancel', close: 'Close' }" :actions="CLOSE" @close="colouring = undefined">
      <HueChoice v-model="hue" label="Colour" />
    </Window>
    <p data-hook="said" style="margin: 0; min-height: 1.25rem; color: var(--stone-text-sub)">{{ said }}</p>
  </div>
</template>
