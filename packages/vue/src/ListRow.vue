<script setup lang="ts">
import { computed, ref, shallowRef, useAttrs } from "vue";
import { listRowStatus, menuPointUnder, takePageHue, type ListRowStatus } from "@glimstone/core";
import Button from "./Button.vue";
import ContextMenu from "./ContextMenu.vue";
import IconTipButton from "./IconTipButton.vue";
import InfoBubble from "./InfoBubble.vue";
import { glyphFor, IconMore, IconTrash, MarkSvg } from "./glyphs";
import type { ListRowAction, ListRowMenu } from "./windowParts";

// One row of a list: a glyph tile, the name, badges, and at its end a More button
// for the rest and one quiet action, both in view (rule 6), in the slots
// `tile`, `badges` and `actions` and the props `action` and `menu`, and the
// row's figure in the slot `value`, a column of fixed width at its end. The
// slot `runs` takes the item's RunStrip just before the More button, and a
// phone leaves it out for the name's room. A click listener makes the whole
// row a way into its object, by keyboard too.
const props = defineProps<{
  name: string;
  /** More about the row, drawn as an "(i)" beside the name. */
  tip?: string | null;
  /** Sets the name in monospace, for a path. */
  mono?: boolean;
  /** A quiet line under the name, such as when it was made or where it comes from. */
  meta?: string;
  /** Lets the buttons drop under the name where the row is narrow, for a short list of the person's own things, where each row's buttons are the point. */
  steady?: boolean;
  /** A row that differs from the rest, as a mark in the state colour with
   *  neutral words. The normal case passes nothing and stays quiet. */
  status?: ListRowStatus;
  /** The one action the row keeps in view, such as Run, as a quiet button. */
  action?: ListRowAction;
  /** Delete in view between the More button and the action, for a list whose rows are removed often, such as downloads. Its glyph alone, never in the fault colour. */
  remove?: ListRowAction;
  /** Every other action, such as pause, edit and delete, in the menu of the More button before the action. */
  menu?: ListRowMenu;
}>();
const look = computed(() => (props.status ? listRowStatus(props.status.tone) : undefined));
const attrs = useAttrs();
const opens = computed(() => !!attrs.onClick);
const nameClass = computed(() => ["glim-list-row-name", { "glim-list-row-name--mono": props.mono }]);

// The row narrows its action to the glyph below this window width, as a connection row does.
const NARROW = 640;
const menuAt = ref<{ x: number; y: number } | null>(null);
const more = shallowRef<HTMLElement | null>(null);

function press(e: KeyboardEvent) {
  e.preventDefault();
  (e.currentTarget as HTMLElement).click();
}
function toggleMenu(e: MouseEvent) {
  more.value = e.currentTarget as HTMLElement;
  menuAt.value = menuAt.value ? null : menuPointUnder(more.value);
}
function reach(e: Event) {
  takePageHue(e.currentTarget as HTMLElement);
}
</script>

<template>
  <div
    data-glim="ListRow"
    role="group"
    :aria-label="name"
    :tabindex="opens ? 0 : undefined"
    :class="['glim-list-row', { 'glim-list-row--opens': opens, 'glim-list-row--steady': steady }]"
    @keydown.enter.self="press"
    @keydown.space.self="press"
  >
    <span v-if="$slots.tile" class="glim-list-row-tile"><slot name="tile" /></span>
    <span v-if="meta" class="glim-list-row-text">
      <span :class="nameClass">
        <span class="glim-list-row-title">{{ name }}</span>
        <span v-if="tip" class="glim-list-row-tip" @click.stop><InfoBubble :tip="tip" /></span>
      </span>
      <span class="glim-list-row-meta">{{ meta }}</span>
    </span>
    <span v-else :class="nameClass">
      <span class="glim-list-row-title">{{ name }}</span>
      <span v-if="tip" class="glim-list-row-tip" @click.stop><InfoBubble :tip="tip" /></span>
    </span>
    <span v-if="$slots.badges || status" class="glim-list-row-facts">
      <span v-if="$slots.badges" class="glim-list-row-badges"><slot name="badges" /></span>
      <span v-if="status" class="glim-list-row-status" :data-tone="status.tone">
        <MarkSvg v-if="look?.mark" :mark="look.mark" class="glim-status-mark" />
        <span v-else :class="['glim-status-dot', { 'glim-live': look?.live }]" aria-hidden="true" />
        <span>{{ status.label }}</span>
        <span v-if="status.tip" class="glim-list-row-tip" @click.stop><InfoBubble :tip="status.tip" /></span>
      </span>
    </span>
    <span v-if="$slots.value" class="glim-list-row-value"><slot name="value" /></span>
    <span v-if="$slots.actions" class="glim-list-row-actions" @click.stop><slot name="actions" /></span>
    <span v-if="action || remove || menu || $slots.runs" class="glim-list-row-end" @click.stop>
      <span v-if="$slots.runs" class="glim-list-row-runs"><slot name="runs" /></span>
      <IconTipButton
        v-if="menu"
        :tip="menu.label"
        aria-haspopup="menu"
        :aria-expanded="menuAt !== null"
        class="glim-btn-bare glim-icon-btn glim-list-row-more"
        @pointerenter="reach"
        @focusin="reach"
        @click="toggleMenu"
      >
        <IconMore />
      </IconTipButton>
      <Button
        v-if="remove"
        tone="subtle"
        compact
        :label="remove.label"
        :label-key="remove.labelKey"
        :glyph="remove.glyph ?? (remove.labelKey ? glyphFor(remove.labelKey) : undefined) ?? IconTrash"
        :disabled="remove.disabled"
        :title="remove.tip"
        @click="remove.onClick()"
      />
      <Button
        v-if="action"
        tone="subtle"
        :label="action.label"
        :label-key="action.labelKey"
        :glyph="action.glyph"
        :disabled="action.disabled"
        :title="action.tip"
        :compact-below="NARROW"
        @click="action.onClick()"
      />
    </span>
    <ContextMenu v-if="menu && menuAt" :x="menuAt.x" :y="menuAt.y" end :items="menu.items" :label="menu.label" :opener="more" @close="menuAt = null" />
  </div>
</template>
