<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { HUE_CHOICES, HUE_CHOICE_TEXT, hueChoiceStep, hueName, hueOwn, huePlace, type HueChoiceText } from "@glimstone/core";
import ColorPicker from "./ColorPicker.vue";

// The colour of an item somebody marks: no colour or one of the palette's
// eight as a row of discs that behaves as one radio group, or a colour mixed
// in the colour picker behind the last disc. v-model holds a palette name such
// as "teal", a mixed `#rrggbb`, or nothing. The palette discs take the
// palette's own variables, so they follow the colour mode and a palette
// picked under Look.
withDefaults(
  defineProps<{
    /** Names the radio group, such as "Colour". */
    label: string;
    text?: HueChoiceText;
  }>(),
  { text: () => HUE_CHOICE_TEXT },
);
const model = defineModel<string | undefined>();

// The colour the picker starts from when nothing was mixed yet.
const START = "#1d99f3";

const row = shallowRef<HTMLElement | null>(null);
const ownDisc = shallowRef<HTMLButtonElement | null>(null);
const mixing = ref(false);
const mixed = computed(() => hueOwn(model.value));
const current = computed(() => (mixed.value ? undefined : huePlace(model.value) === undefined ? "" : model.value));

function step(e: KeyboardEvent, at: number) {
  const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
  const next = hueChoiceStep(e.key, at, HUE_CHOICES.length, rtl);
  if (next === undefined) return;
  e.preventDefault();
  model.value = HUE_CHOICES[next] || undefined;
  row.value?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
}

// The picker opens on the colour in force, so mixing starts from what shows.
function start(): string {
  const at = huePlace(model.value);
  if (mixed.value) return mixed.value;
  if (at === undefined || !ownDisc.value) return START;
  return hueOwn(getComputedStyle(ownDisc.value).getPropertyValue(`--rb-${at}`).trim()) ?? START;
}
</script>

<template>
  <div data-glim="HueChoice" class="glim-hue-choice">
    <div ref="row" role="radiogroup" :aria-label="label" style="display: contents">
      <button
        v-for="(hue, at) in HUE_CHOICES"
        :key="hue || 'none'"
        type="button"
        role="radio"
        :aria-checked="hue === current"
        :aria-label="hueName(hue, text)"
        :title="hueName(hue, text)"
        :tabindex="hue === (current ?? '') ? 0 : -1"
        :class="hue ? 'glim-hue-disc' : 'glim-hue-disc glim-hue-disc--none'"
        @click="model = hue || undefined"
        @keydown="step($event, at)"
      >
        <span :style="hue ? { background: `var(--rb-${at - 1})` } : undefined" />
      </button>
    </div>
    <button
      ref="ownDisc"
      type="button"
      :aria-pressed="!!mixed"
      :aria-label="mixed ? hueName(mixed, text) : text.own"
      :title="mixed ? hueName(mixed, text) : text.ownHint"
      class="glim-hue-disc glim-hue-disc--own"
      @click="mixing = !mixing"
    >
      <span :style="mixed ? { background: mixed } : undefined" />
    </button>
    <ColorPicker v-if="mixing" :model-value="start()" :anchor="ownDisc" :text="text.picker" :names="false" @apply="(hex) => (model = hex)" @close="mixing = false" />
  </div>
</template>
