<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import {
  LINE_COLOR_CHOICE_TEXT,
  colorChoiceTaken,
  hueChoiceStep,
  lineColorChecked,
  lineColorChoices,
  lineColorName,
  lineColorOwn,
  type LineColorChoiceText,
} from "@glimstone/core";
import ColorPicker from "./ColorPicker.vue";

// The colour row of one line of a graph, laid out as the accent row is: the
// line's default as a ring first, the eight presets, and a swatch of one's own
// after them that opens the colour picker. v-model holds a hex, or nothing
// while the default stands.
const props = withDefaults(
  defineProps<{
    /** The app's own colour for the line, as `#rrggbb`. */
    defaultValue: string;
    /** Names the radio group, such as "Download line". */
    label: string;
    text?: LineColorChoiceText;
  }>(),
  { text: () => LINE_COLOR_CHOICE_TEXT },
);
const model = defineModel<string | undefined>();

const row = shallowRef<HTMLElement | null>(null);
const ownSwatch = shallowRef<HTMLButtonElement | null>(null);
const mixing = ref(false);
const choices = lineColorChoices();
const checked = computed(() => lineColorChecked(model.value));
const mixed = computed(() => lineColorOwn(model.value));

function step(e: KeyboardEvent, at: number) {
  const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
  const next = hueChoiceStep(e.key, at, choices.length, rtl);
  if (next === undefined) return;
  e.preventDefault();
  model.value = choices[next] || undefined;
  row.value?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
}
</script>

<template>
  <div data-glim="LineColorChoice" class="glim-hue-choice">
    <div ref="row" role="radiogroup" :aria-label="label" style="display: contents">
      <button
        v-for="(choice, at) in choices"
        :key="choice || 'default'"
        type="button"
        role="radio"
        :aria-checked="at === checked"
        :aria-label="lineColorName(choice, text)"
        :title="lineColorName(choice, text)"
        :tabindex="at === Math.max(checked, 0) ? 0 : -1"
        :class="choice ? 'glim-hue-disc' : 'glim-hue-disc glim-line-color-default'"
        @click="model = choice || undefined"
        @keydown="step($event, at)"
      >
        <span :style="choice ? { background: choice } : { '--line-default': defaultValue }" />
      </button>
    </div>
    <button
      ref="ownSwatch"
      type="button"
      :aria-pressed="!!mixed"
      :aria-label="mixed ? lineColorName(mixed, text) : text.own"
      :title="mixed ? lineColorName(mixed, text) : text.ownHint"
      class="glim-hue-disc glim-hue-disc--own"
      @click="mixing = !mixing"
    >
      <span :style="mixed ? { background: mixed } : undefined" />
    </button>
    <ColorPicker
      v-if="mixing"
      :model-value="model || defaultValue"
      :anchor="ownSwatch"
      :text="text.picker"
      :names="false"
      @apply="(hex) => (model = colorChoiceTaken(hex, props.defaultValue))"
      @close="mixing = false"
    />
  </div>
</template>
