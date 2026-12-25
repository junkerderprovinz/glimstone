<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { moveItem, opensInApp, reorderList, SETTINGS_NAV_TEXT, settingsNavTilesView, settingsNavView, watchSettingsNavRoom, type SettingsNavText } from "@glimstone/core";
import { useLayout } from "./engines";
import { IconBack, IconForward } from "./glyphs";
import type { SettingsNavGroup } from "./settingsNavItem";

// The pages of a settings area in a column of its own, and the page beside it
// in the default slot: with cards a column of tiles in the person's order,
// without them a light list in titled groups. Below 36rem of its own width it
// becomes a phone's two steps, the pages and then a page with a back link to
// them.
const props = defineProps<{
  groups: SettingsNavGroup[];
  /** The page that is showing. Without one a phone shows the list itself. */
  modelValue: string | null;
  /** The area's name, such as "Settings": the list's accessible name and the
   *  back link's words. */
  label: string;
  /** Where the back link leads, the list's own address. Without one it is a button. */
  backHref?: string;
  /** The person's order of the pages as ids, which the tiles follow with cards.
   *  Without one they stand in the order of the groups. */
  order?: readonly string[] | null;
  /** The words the component brings along, in the app's language. */
  text?: Partial<SettingsNavText>;
  /** Hears the page a row opens, and null from the back link. Without a
   *  listener a row with an href is a plain link for the app's router. */
  "onUpdate:modelValue"?: (id: string | null) => void;
  /** Hears the whole new order once a tile is dragged or moved with Alt and an
   *  arrow key. Without a listener, and always without cards, nothing moves. */
  onReorder?: (order: string[]) => void;
}>();

const id = useId();
const layout = useLayout();
const cards = computed(() => layout.value !== "flat");
const reorder = computed(() => cards.value && !!props.onReorder);
const view = computed(() => settingsNavView(props.groups, props.modelValue));
const tiles = computed(() => settingsNavTilesView(props.groups, props.modelValue, props.order));
const words = computed(() => ({ ...SETTINGS_NAV_TEXT, ...props.text }));
const nav = ref<HTMLElement>();

let stop: (() => void) | undefined;
watch(
  [reorder, nav],
  ([on, list]) => {
    stop?.();
    stop = undefined;
    if (!on || !list) return;
    stop = reorderList(list, {
      items: () => [...list.children] as HTMLElement[],
      onMove: (from, to) => props.onReorder?.(moveItem(tiles.value.tiles.map((t) => t.item.id), from, to)),
      moved: (from, to, count) => words.value.moved(tiles.value.tiles[from]?.item.label ?? "", to + 1, count),
    });
  },
  { flush: "post" },
);
onBeforeUnmount(() => stop?.());
let unroom: (() => void) | undefined;
onMounted(() => {
  if (nav.value) unroom = watchSettingsNavRoom(nav.value);
});
onBeforeUnmount(() => unroom?.());

function open(e: MouseEvent, next: string | null, link: boolean) {
  const change = props["onUpdate:modelValue"];
  if (!change || (link && !opensInApp(e))) return;
  e.preventDefault();
  if (next !== props.modelValue) change(next);
}
</script>

<template>
  <div data-glim="SettingsNav" :data-root="view.root ? '' : undefined" class="glim-settings">
    <nav ref="nav" :class="['glim-settings-nav', { 'glim-settings-tiles': cards, 'glim-settings-tiles--reorder': reorder }]" :aria-label="label">
      <template v-if="cards">
        <component
          :is="tile.item.href ? 'a' : 'button'"
          v-for="tile in tiles.tiles"
          :key="tile.item.id"
          :href="tile.item.href"
          :type="tile.item.href ? undefined : 'button'"
          :class="tile.className"
          :style="tile.style"
          :aria-current="tile.active ? 'page' : undefined"
          :aria-keyshortcuts="reorder ? 'Alt+ArrowUp Alt+ArrowDown' : undefined"
          @click="open($event, tile.item.id, !!tile.item.href)"
        >
          <component :is="tile.item.glyph" v-if="tile.item.glyph" />
          <span class="glim-sel-tile-label">{{ tile.item.label }}</span>
          <span class="glim-settings-chevron" aria-hidden="true"><IconForward /></span>
        </component>
      </template>
      <template v-else>
        <div v-for="(g, i) in view.groups" :key="g.title" class="glim-settings-group" role="group" :aria-labelledby="`${id}-${i}`">
          <div :id="`${id}-${i}`" class="glim-settings-group-title">{{ g.title }}</div>
          <component
            :is="row.item.href ? 'a' : 'button'"
            v-for="row in g.rows"
            :key="row.item.id"
            :href="row.item.href"
            :type="row.item.href ? undefined : 'button'"
            :class="row.className"
            :style="row.style"
            :aria-current="row.active ? 'page' : undefined"
            @click="open($event, row.item.id, !!row.item.href)"
          >
            <component :is="row.item.glyph" v-if="row.item.glyph" />
            <span class="glim-nav-label">{{ row.item.label }}</span>
            <span class="glim-settings-chevron" aria-hidden="true"><IconForward /></span>
          </component>
        </div>
      </template>
    </nav>
    <div class="glim-settings-page">
      <component :is="backHref ? 'a' : 'button'" :href="backHref" :type="backHref ? undefined : 'button'" class="glim-settings-back" @click="open($event, null, !!backHref)">
        <IconBack />
        <span>{{ label }}</span>
      </component>
      <slot />
    </div>
  </div>
</template>
