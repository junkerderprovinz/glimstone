<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { dropRows, groupRows, moveRows, reorderList, type ListGroupPlace } from "@glimstone/core";
import { ListGroupHead, ListRow, type ListRowAction, type ListRowMenu } from "@glimstone/vue";
import { FOLDED, LIST_GROUPS, LIST_ITEMS, groupName, type DemoGroup, type DemoItem } from "../listGroupData";
import { glyph, Glyph } from "../vue/glyph";

const items = shallowRef(LIST_ITEMS);
const groups = shallowRef(LIST_GROUPS);
const folded = shallowRef<ReadonlySet<string>>(new Set(FOLDED));
const said = ref("");
const list = shallowRef<HTMLUListElement | null>(null);
const rows = computed(() => groupRows(items.value, groups.value, folded.value));

const shown = computed(() =>
  rows.value.map((row) => {
    if (row.kind === "item") return { kind: "item" as const, key: row.id, id: row.id };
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
const menu = (name: string): ListRowMenu => ({
  label: "More",
  items: [
    { label: "Rename", glyph: glyph("IconPencil"), onSelect: () => (said.value = `Rename ${name}`) },
    { label: "Delete group", glyph: glyph("IconTrash"), onSelect: () => (said.value = `Delete ${name}`) },
  ],
});
</script>

<template>
  <div style="display: grid; gap: 12px; width: 100%; max-width: 560px">
    <ul ref="list" style="display: grid; gap: 2px; margin: 0; padding: 0; list-style: none">
      <template v-for="row in shown" :key="row.key">
        <li v-if="row.kind === 'item'">
          <ListRow :name="row.id">
            <template #tile><Glyph name="IconFolder" /></template>
          </ListRow>
        </li>
        <ListGroupHead
          v-else
          :name="row.group.name"
          :items="row.states"
          :folded="folded.has(row.group.id)"
          :hue="row.group.hue"
          :action="run(row.group)"
          :menu="menu(row.group.name)"
          @fold="onFold(row.group, $event)"
        />
      </template>
    </ul>
    <p data-hook="said" style="margin: 0; min-height: 1.25rem; color: var(--stone-text-sub)">{{ said }}</p>
  </div>
</template>
