<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { DEFAULT_ACCENT, TONE_CHOICE_TEXT, hueChoiceStep, toneChecked, toneChoices, toneName, toneOwn, type ToneChoiceText } from "@glimstone/core";
import ColorPicker from "./ColorPicker.vue";

// The ground tone row of an app's Look page: the accent as a ring first, which
// the stone follows until told otherwise, the eight presets, and a swatch of
// one's own after them that opens the colour picker. v-model holds what
// applyTone() takes: a hex, or nothing to follow the accent.
withDefaults(
  defineProps<{
    /** Names the radio group, such as "Ground tone". */
    label: string;
    text?: ToneChoiceText;
  }>(),
  { text: () => TONE_CHOICE_TEXT },
);
const model = defineModel<string | undefined>();

const row = shallowRef<HTMLElement | null>(null);
const ownSwatch = shallowRef<HTMLButtonElement | null>(null);
const mixing = ref(false);
const choices = toneChoices();
const checked = computed(() => toneChecked(model.value));
const mixed = computed(() => toneOwn(model.value));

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
  <div data-glim="ToneChoice" class="glim-hue-choice">
    <div ref="row" role="radiogroup" :aria-label="label" style="display: contents">
      <button
        v-for="(choice, at) in choices"
        :key="choice || 'accent'"
        type="button"
        role="radio"
        :aria-checked="at === checked"
        :aria-label="toneName(choice, text)"
        :title="toneName(choice, text)"
        :tabindex="at === Math.max(checked, 0) ? 0 : -1"
        :class="choice ? 'glim-hue-disc' : 'glim-hue-disc glim-tone-follow'"
        @click="model = choice || undefined"
        @keydown="step($event, at)"
      >
        <span :style="choice ? { background: choice } : undefined" />
      </button>
    </div>
    <button
      ref="ownSwatch"
      type="button"
      :aria-pressed="!!mixed"
      :aria-label="mixed ? toneName(mixed, text) : text.own"
      :title="mixed ? toneName(mixed, text) : text.ownHint"
      class="glim-hue-disc glim-hue-disc--own"
      @click="mixing = !mixing"
    >
      <span :style="mixed ? { background: mixed } : undefined" />
    </button>
    <ColorPicker
      v-if="mixing"
      :model-value="model || DEFAULT_ACCENT"
      :anchor="ownSwatch"
      :text="text.picker"
      :names="false"
      @apply="(hex) => (model = hex)"
      @close="mixing = false"
    />
  </div>
</template>
