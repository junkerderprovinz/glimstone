<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { LIST_GROUP_TEXT, badgeClassName, groupState, hueStyle, hueVars, menuPointUnder, takePageHue, type ListGroupText, type ListItemState } from "@glimstone/core";
import Button from "./Button.vue";
import ContextMenu from "./ContextMenu.vue";
import IconTipButton from "./IconTipButton.vue";
import { IconExpand, IconMore } from "./glyphs";
import type { ListRowAction, ListRowMenu } from "./windowParts";

// A group's heading in a grouped list, the top of the group's card: the name
// in the notch, the fold and how its items stand, and on the top edge one
// action and a More button. It is one of the list's own items, so
// reorderList carries it like the rest, and an item let go on it joins the
// group. The attributes of an <li> fall through to the heading.
const props = withDefaults(
  defineProps<{
    name: string;
    /** How each of its items stands, folded away or not. */
    items: readonly ListItemState[];
    /** Whether its items are folded away. The heading of the items in no group leaves it out and draws no fold. */
    folded?: boolean;
    /** Hears the state a press on the fold button asks for. */
    onFold?: (folded: boolean) => void;
    /** The group's colour, a palette name or `#rrggbb`, which it wears with the rainbow look off too. */
    hue?: string;
    /** Its place among the list's groups, which gives it the rainbow look's colour when it has none of its own. */
    place?: number;
    /** The one action it keeps in view, such as running its items, as a quiet button. */
    action?: ListRowAction;
    /** Every other action, such as rename, move and delete, behind the More button. */
    menu?: ListRowMenu;
    text?: ListGroupText;
  }>(),
  { folded: false, text: () => LIST_GROUP_TEXT },
);

// The action narrows to its glyph below this window width, as a list row's does.
const NARROW = 640;
const menuAt = ref<{ x: number; y: number } | null>(null);
const more = shallowRef<HTMLElement | null>(null);
const state = computed(() => groupState(props.items));
const own = computed(() => hueStyle(props.hue));
const vars = computed(() => own.value ?? (props.place === undefined ? undefined : hueVars(props.place)));
const nameClass = badgeClassName({ tone: "heading", size: "heading", wrap: true, inFlow: true });
const foldLabel = computed(() => props.text.fold(props.name, props.folded));

function toggleMenu(e: MouseEvent) {
  more.value = e.currentTarget as HTMLElement;
  menuAt.value = menuAt.value ? null : menuPointUnder(more.value);
}
function reach(e: Event) {
  takePageHue(e.currentTarget as HTMLElement);
}
</script>

<template>
  <li
    data-glim="ListGroupHead"
    :data-folded="folded ? '' : undefined"
    :style="vars"
    :class="['glim-list-group-head', { 'glim-hue': vars, 'glim-hue-own': own }]"
  >
    <span :class="['glim-list-group-name', nameClass]">{{ name }}</span>
    <button v-if="onFold" type="button" class="glim-btn-bare glim-list-group-fold" :aria-expanded="!folded" :aria-label="foldLabel" :title="foldLabel" @click="onFold(!folded)">
      <IconExpand />
    </button>
    <span class="glim-list-group-state" :data-state="state.state">{{ text.state(state) }}</span>
    <span v-if="action || menu" class="glim-list-group-end" @click.stop>
      <Button
        v-if="action"
        tone="subtle"
        :label="action.label"
        :label-key="action.labelKey"
        :glyph="action.glyph"
        :disabled="action.disabled"
        :compact-below="NARROW"
        @click="action.onClick()"
      />
      <IconTipButton
        v-if="menu"
        :tip="menu.label"
        aria-haspopup="menu"
        :aria-expanded="menuAt !== null"
        class="glim-btn-bare glim-icon-btn"
        @pointerenter="reach"
        @focusin="reach"
        @click="toggleMenu"
      >
        <IconMore />
      </IconTipButton>
      <ContextMenu v-if="menu && menuAt" :x="menuAt.x" :y="menuAt.y" end :items="menu.items" :label="menu.label" :opener="more" @close="menuAt = null" />
    </span>
  </li>
</template>
