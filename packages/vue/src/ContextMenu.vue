<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch, type Component } from "vue";
import {
  claimMenu,
  closeMenuOutside,
  focusedAsker,
  focusFirstMenuRow,
  focusMenuRow,
  focusMenuRowByLetter,
  isTypeahead,
  isMenuHead,
  menuLevels,
  menuMove,
  menuOpensSub,
  menuRowView,
  placeMenu,
  placeSubmenu,
  returnFocus,
  portalTarget,
  watchArmed,
} from "@glimstone/core";
import MenuRows from "./MenuRows.vue";
import type { MenuEntry, MenuItem } from "./windowParts";

// A menu at a point: a right-click on a row, the More button of a list, or a
// menu of the bar. Mount it with v-if and unmount it on `close`. The model,
// the placing and the keys come from menu.ts in the core.
//
// A submenu opens beside its row as a menu of its own on the body, and a
// submenu's row can open one in turn. A checkbox item leaves the menu open, so
// several can be ticked in a row; the caller flips `checked` and the row
// follows. A row with `ask` asks in place on its first press, as a
// ConfirmButton does, and runs on the second.
const props = withDefaults(
  defineProps<{
    /** The point the menu hangs from, in viewport pixels, such as the pointer's. */
    x: number;
    y: number;
    items: MenuEntry[];
    /** Stand the menu on the point instead, for a menu opened from a bar at the bottom. */
    above?: boolean;
    /** Line the menu's end edge up with the point, for a menu opened from a button at a row's end (`menuPointUnder()`). */
    end?: boolean;
    /** The menu's accessible name. */
    label?: string;
    /** The menu element's id, for a caller or a script that looks for it. */
    id?: string;
    /** The control that opened the menu. A click on it is not a click outside,
     *  and focus goes back to it; without one, focus goes back to wherever it was. */
    opener?: HTMLElement | null;
    /** Opens with the focus on the last row, as ArrowUp on a menu bar's word asks. */
    fromEnd?: boolean;
  }>(),
  { above: false, end: false, label: undefined, opener: null, fromEnd: false },
);
// `close` on every way out: a choice, Escape, Tab or a click outside. `step`
// on left or right over a row without a submenu, for a bar that moves on.
const emit = defineEmits<{ close: []; step: [direction: 1 | -1] }>();

const panels: (HTMLElement | null)[] = [];
const asker = focusedAsker();
const pos = ref({ left: props.x, top: props.y });
// The open row of each level, the first menu's first.
const open = shallowRef<{ at: number; focus: boolean }[]>([]);
const subPos = ref<{ left: number; top: number }[]>([]);
const asking = shallowRef<{ level: number; at: number } | null>(null);
const placed: string[] = [];

const levels = computed(() => menuLevels<Component>(props.items, open.value.map((o) => o.at)));
const hostOf = (level: number) => {
  const o = open.value[level - 1];
  return o && (levels.value[level - 1]?.[o.at] as MenuItem | undefined);
};
const viewport = () => ({ width: innerWidth, height: innerHeight });
const panel = (level: number) => panels[level] ?? undefined;

// Focus goes back only on a way out somebody chose; a click elsewhere keeps
// the focus it gave.
function finish(handBack: boolean) {
  emit("close");
  if (handBack) returnFocus(props.opener ?? asker);
}

function place() {
  const el = panel(0);
  if (el) pos.value = placeMenu(props.x, props.y, { width: el.offsetWidth, height: el.offsetHeight }, viewport(), props.above, props.end, getComputedStyle(el).direction === "rtl");
}
watch(() => [props.x, props.y, props.above, props.end], place, { flush: "post" });

let release: (() => void) | undefined;
let outside: (() => void) | undefined;
onMounted(() => {
  place();
  release = claimMenu(finish);
  outside = closeMenuOutside(
    () => [...panels, props.opener],
    () => finish(false),
  );
  const first = panel(0);
  if (first && props.fromEnd) focusMenuRow(first, "last");
  else if (first) focusFirstMenuRow(first);
});
onUnmounted(() => {
  release?.();
  outside?.();
});

// Only the deepest level can be new: opening goes one level at a time, and a
// level that stays where it was keeps its place and its focus.
watch(
  [open, () => levels.value.length],
  ([path, count]) => {
    const depth = count - 1;
    const key = path.slice(0, depth).map((o) => o.at).join("/");
    placed.length = depth;
    if (depth === 0 || placed[depth - 1] === key) return;
    const row = panel(depth - 1)?.querySelector(`[data-row="${path[depth - 1]!.at}"]`);
    const el = panel(depth);
    if (!row || !el) return;
    placed[depth - 1] = key;
    const rtl = getComputedStyle(panel(0)!).direction === "rtl";
    subPos.value = [...subPos.value.slice(0, depth - 1), placeSubmenu(row.getBoundingClientRect(), { width: el.offsetWidth, height: el.offsetHeight }, viewport(), rtl)];
    if (path[depth - 1]!.focus) focusFirstMenuRow(el);
  },
  { flush: "post" },
);

watch(
  asking,
  (ask, _, onCleanup) => {
    if (!ask) return;
    const row = panel(ask.level)?.querySelector<HTMLElement>(`[data-row="${ask.at}"]`);
    if (!row) return;
    row.focus();
    onCleanup(watchArmed(row, () => (asking.value = null)));
  },
  { flush: "post" },
);

function pick(level: number, at: number) {
  const entry = levels.value[level]![at]!;
  if (entry === "-") return;
  if (isMenuHead(entry)) {
    finish(true);
    entry.edit?.onSelect();
    return;
  }
  if (menuOpensSub(entry)) {
    open.value = [...open.value.slice(0, level), { at, focus: true }];
    return;
  }
  if (menuRowView(entry).staysOpen) {
    entry.onSelect?.();
    return;
  }
  if (entry.ask && (asking.value?.level !== level || asking.value.at !== at)) {
    asking.value = { level, at };
    return;
  }
  finish(true);
  entry.onSelect?.();
}

function keys(e: KeyboardEvent, level: number) {
  if (e.key === "Tab") return finish(false);
  const el = e.currentTarget as HTMLElement;
  if (isTypeahead(e)) {
    if (focusMenuRowByLetter(el, e.key)) e.preventDefault();
    return;
  }
  const move = menuMove(e.key, getComputedStyle(el).direction === "rtl");
  if (!move) return;
  e.preventDefault();
  if (move !== "in" && move !== "out") return focusMenuRow(el, move);
  const at = Number((document.activeElement as HTMLElement | null)?.dataset.row);
  if (move === "in" && menuOpensSub(levels.value[level]![at])) open.value = [...open.value.slice(0, level), { at, focus: true }];
  else if (level === 0) emit("step", move === "in" ? 1 : -1);
  else if (move === "out") {
    panel(level - 1)?.querySelector<HTMLElement>(`[data-row="${open.value[level - 1]!.at}"]`)?.focus();
    open.value = open.value.slice(0, level - 1);
  }
}

function hover(e: MouseEvent, level: number) {
  const row = (e.target as Element).closest<HTMLElement>("[data-row]");
  if (!row) return;
  const at = Number(row.dataset.row);
  if (menuOpensSub(levels.value[level]![at])) {
    if (open.value[level]?.at !== at) open.value = [...open.value.slice(0, level), { at, focus: false }];
  } else if (open.value.length > level) open.value = open.value.slice(0, level);
}
</script>

<template>
  <Teleport :to="portalTarget()">
    <div
      :id="id"
      :ref="(el) => (panels[0] = el as HTMLElement | null)"
      data-glim="ContextMenu"
      role="menu"
      :aria-label="label"
      class="glim-menu"
      :style="{ left: `${pos.left}px`, top: `${pos.top}px` }"
      @keydown="keys($event, 0)"
      @mouseover="hover($event, 0)"
      @contextmenu.prevent
    >
      <MenuRows :entries="levels[0]!" :open-at="open[0]?.at" :asking="asking?.level === 0 ? asking.at : undefined" @pick="pick(0, $event)" />
    </div>
    <div
      v-for="(entries, i) in levels.slice(1)"
      :id="hostOf(i + 1)?.subId"
      :key="i + 1"
      :ref="(el) => (panels[i + 1] = el as HTMLElement | null)"
      role="menu"
      :aria-label="hostOf(i + 1)?.label"
      class="glim-menu"
      :style="{ left: `${subPos[i]?.left ?? 0}px`, top: `${subPos[i]?.top ?? 0}px` }"
      @keydown="keys($event, i + 1)"
      @mouseover="hover($event, i + 1)"
      @contextmenu.prevent
    >
      <MenuRows :entries="entries" :open-at="open[i + 1]?.at" :asking="asking?.level === i + 1 ? asking.at : undefined" @pick="pick(i + 1, $event)" />
    </div>
  </Teleport>
</template>
