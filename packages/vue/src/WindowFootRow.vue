<script setup lang="ts">
import { computed } from "vue";
import { leavingRef, runWindowAction, watchButtonRowFit, windowFoot } from "@glimstone/core";
import Button from "./Button.vue";
import ConfirmButton from "./ConfirmButton.vue";
import { IconCancel, IconClose } from "./glyphs";
import type { WindowAction } from "./windowParts";

// The foot of a Window or a Sheet: a quiet start line and the actions at the
// end, with Cancel or Close added by windowFoot() in the core. The `start` slot
// takes markup for the start line.
const props = defineProps<{
  actions: WindowAction[];
  start?: string;
  hasStart: boolean;
  text: { cancel: string; close: string };
}>();
const emit = defineEmits<{ close: [] }>();

const foot = computed(() =>
  windowFoot<WindowAction>(props.actions, props.hasStart, {
    cancel: { label: props.text.cancel, labelKey: "common.cancel", glyph: IconCancel, wayOut: true },
    close: { label: props.text.close, labelKey: "common.close", glyph: IconClose, wayOut: true },
  }),
);

const fitRow = leavingRef(watchButtonRowFit);
const press = (action: WindowAction) => runWindowAction(action, () => emit("close"));
const shared = (a: WindowAction) => ({ ...a.attrs, label: a.label, labelKey: a.labelKey, glyph: a.glyph, busy: a.busy, title: a.title, disabled: a.disabled });
</script>

<template>
  <div v-if="foot.length" class="glim-modal-foot">
    <span v-if="hasStart" class="glim-window-start"><slot name="start">{{ start }}</slot></span>
    <div :ref="fitRow" class="glim-window-actions">
      <template v-for="(a, i) in foot" :key="i">
        <ConfirmButton v-if="a.ask" v-bind="{ ...shared(a), ...a.ask }" :tone="a.primary ? 'accent' : 'neutral'" @confirm="press(a)" />
        <Button v-else v-bind="shared(a)" :tone="a.tone ?? (a.primary ? 'accent' : 'neutral')" @click="press(a)" />
      </template>
    </div>
  </div>
</template>
