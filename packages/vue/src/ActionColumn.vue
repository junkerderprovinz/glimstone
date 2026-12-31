<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { columnIsTight, leavingRef, openColumn, portalTarget, type ColumnHandle } from "@glimstone/core";
import Button from "./Button.vue";
import { IconClose } from "./glyphs";
import type { ColumnEntry } from "./windowParts";

// Opens a button into its choices, each a button of its own in a column over
// the one that was pressed, such as the ways to add something. Mount it with
// v-if to open it, and unmount it on `close` or once an entry has run. The
// last entry stands nearest to the button and takes the focus, and Cancel
// covers the button itself.
const props = defineProps<{
  /** What the choice is about, for a screen reader. */
  label: string;
  /** The choices from top to bottom, the usual one last. */
  entries: ColumnEntry[];
  /** The button that opened it, or the box around it. */
  anchor: HTMLElement | null;
  text: { cancel: string };
}>();
// `close` when nothing was chosen: Cancel, Escape and a press beside the column.
const emit = defineEmits<{ close: [] }>();

const leaving = leavingRef();
const column = useTemplateRef<HTMLElement>("column");
const tight = columnIsTight(props.anchor);
let handle: ColumnHandle | undefined;
onMounted(() => {
  handle = openColumn(column.value!, props.anchor, () => emit("close"));
});
onBeforeUnmount(() => handle?.close());

function pressBeside(e: MouseEvent) {
  if (!(e.target as Element).closest("button")) handle?.leave();
}
</script>

<template>
  <Teleport :to="portalTarget()">
    <div :ref="leaving" class="glim-modal-backdrop" @mousedown="pressBeside">
      <div ref="column" data-glim="ActionColumn" class="glim-column">
        <div role="menu" :aria-label="label" class="glim-column-menu">
          <button
            v-for="(entry, i) in entries"
            :key="entry.id"
            v-bind="entry.attrs"
            type="button"
            role="menuitem"
            :disabled="entry.reason !== undefined"
            class="glim-column-item glim-stagger-row"
            :style="{ '--row-i': entries.length - 1 - i }"
            @click="handle?.choose(entry)"
          >
            <span v-if="entry.glyph" class="glim-column-glyph" aria-hidden="true"><component :is="entry.glyph" /></span>
            <span class="glim-column-words">
              <span>{{ entry.label }}</span>
              <span v-if="entry.reason" class="glim-column-reason">{{ entry.reason }}</span>
            </span>
          </button>
        </div>
        <Button :label="text.cancel" label-key="cancel" :glyph="IconClose" tone="accent" :compact="tight" class="glim-column-cancel" @click="handle?.leave()" />
      </div>
    </div>
  </Teleport>
</template>
