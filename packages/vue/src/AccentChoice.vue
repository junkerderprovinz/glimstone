<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from "vue";
import {
  ACCENT_CHOICE_TEXT,
  DEFAULT_ACCENT,
  MARKS,
  SYSTEM_ACCENT,
  accentChecked,
  accentChoices,
  accentName,
  accentOwn,
  contrastOn,
  hueChoiceStep,
  resolveAccent,
  subscribeSystemAccent,
  systemAccent,
  type AccentChoiceText,
} from "@glimstone/core";
import ColorPicker from "./ColorPicker.vue";
import { MarkSvg } from "./glyphs";

// The accent row of an app's Look page: the device's own colour behind the
// wand where it gives one, the eight presets as fixed examples, and a swatch
// of one's own after them that opens the colour picker. v-model holds what
// applyAccent() takes: a hex, "system", or nothing for the default. The
// device's colour comes from setSystemAccent(), so the wand shows wherever the
// app feeds it.
withDefaults(
  defineProps<{
    /** Names the radio group, such as "Accent". */
    label: string;
    text?: AccentChoiceText;
  }>(),
  { text: () => ACCENT_CHOICE_TEXT },
);
const model = defineModel<string | undefined>();

const system = ref(systemAccent());
onBeforeUnmount(subscribeSystemAccent(() => (system.value = systemAccent())));

const row = shallowRef<HTMLElement | null>(null);
const ownSwatch = shallowRef<HTMLButtonElement | null>(null);
const mixing = ref(false);
const choices = computed(() => accentChoices(system.value));
const checked = computed(() => accentChecked(model.value, system.value));
const mixed = computed(() => accentOwn(model.value));

function step(e: KeyboardEvent, at: number) {
  const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
  const next = hueChoiceStep(e.key, at, choices.value.length, rtl);
  if (next === undefined) return;
  e.preventDefault();
  model.value = choices.value[next];
  row.value?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
}
</script>

<template>
  <div data-glim="AccentChoice" class="glim-hue-choice">
    <div ref="row" role="radiogroup" :aria-label="label" style="display: contents">
      <button
        v-for="(choice, at) in choices"
        :key="choice"
        type="button"
        role="radio"
        :aria-checked="at === checked"
        :aria-label="accentName(choice, text)"
        :title="accentName(choice, text)"
        :tabindex="at === Math.max(checked, 0) ? 0 : -1"
        :class="choice === SYSTEM_ACCENT ? 'glim-hue-disc glim-accent-system' : 'glim-hue-disc'"
        @click="model = choice"
        @keydown="step($event, at)"
      >
        <span v-if="choice === SYSTEM_ACCENT" :style="{ background: system, color: contrastOn(system!) }"><MarkSvg :mark="MARKS.accentSystem" /></span>
        <span v-else :style="{ background: choice }" />
      </button>
    </div>
    <button
      ref="ownSwatch"
      type="button"
      :aria-pressed="!!mixed"
      :aria-label="mixed ? accentName(mixed, text) : text.own"
      :title="mixed ? accentName(mixed, text) : text.ownHint"
      class="glim-hue-disc glim-hue-disc--own"
      @click="mixing = !mixing"
    >
      <span :style="mixed ? { background: mixed } : undefined" />
    </button>
    <ColorPicker
      v-if="mixing"
      :model-value="resolveAccent(model, system) ?? DEFAULT_ACCENT"
      :anchor="ownSwatch"
      :text="text.picker"
      :names="false"
      @apply="(hex) => (model = hex)"
      @close="mixing = false"
    />
  </div>
</template>
