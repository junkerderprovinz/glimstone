<script setup lang="ts">
import { computed } from "vue";
import { meterFigure, meterShowsValue, meterView, SPACE_METER_TEXT, spaceMeterBar, spaceMeterView, type MeterSize, type MeterSpace, type SpaceMeterText } from "@glimstone/core";
import { useTipBubble } from "./tipBubble";
import TipBubble from "./TipBubble.vue";

// A level that stands, such as how full a disk is. meterView() in the core
// decides when it turns red and how it runs without a value. Given `space`, it
// is the space meter: an 8px bar with what is used and what is free under it.
// Attributes go to the track, beside the bubble.
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    /** From 0 to 1. Without it the meter shows stripes while the level is still being read. */
    value?: number | null;
    /** The accessible name, such as the disk's. */
    label: string;
    /** `small` sits beside a row's name, `medium` is as wide as its column. */
    size?: MeterSize;
    /** From here on the fill is the fault colour. */
    threshold?: number;
    /** From here up to `threshold` the fill is the warning colour. Three quarters for a space meter. */
    warnAt?: number;
    /** The bytes a disk or a storage holds, which makes this a space meter. */
    space?: MeterSpace;
    /** The words of a space meter's two lines, from `componentText(lang).spaceMeter`. */
    text?: SpaceMeterText;
    /** Slim and grey, for a footer line or a dense list. Inside a button it takes the accent when the button is reached. */
    quiet?: boolean;
    /** The level in words, such as "120 GB free of 4 TB": read out, and shown in the bubble. */
    valueText?: string;
    /** The figure beside the track, such as "1.4 / 2 TB". The percentage when left out. */
    figure?: string;
    /** Shows the figure beside the track. On by default for `medium`, off for `small` and `quiet`. */
    showValue?: boolean;
  }>(),
  { value: null, size: "medium", threshold: 0.9, text: () => SPACE_METER_TEXT, quiet: false, showValue: undefined },
);
const view = computed(() => meterView(props.value, { size: props.size, threshold: props.threshold, warnAt: props.warnAt, quiet: props.quiet }));
const spaceView = computed(() => (props.space ? spaceMeterView(props.space, props.text) : null));
const spaceBar = computed(() => spaceView.value && spaceMeterBar(spaceView.value.value, { threshold: props.threshold, warnAt: props.warnAt }));
const busy = computed(() => view.value.percent === null);
const bubble = useTipBubble(() => props.valueText);
const shown = computed(() => meterShowsValue(props.size, props.quiet, props.showValue));
</script>

<!-- The figure repeats what the meter already says, so a screen reader hears it once,
     and so do the space meter's two lines. Its fill sloshes at its end like every
     fill level, as lively as the motion setting allows. -->
<template>
  <template v-if="space">
    <span v-if="spaceView && spaceBar" class="glim-meter-space">
      <span
        data-glim="Meter"
        v-bind="$attrs"
        role="meter"
        :aria-label="label"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="spaceBar.percent ?? undefined"
        :aria-valuetext="valueText ?? `${spaceView.used}, ${spaceView.free}`"
        :class="spaceBar.className"
      >
        <span class="glim-meter-fill glim-slosh-edge" :style="{ width: spaceBar.width ?? undefined }">
          <span class="glim-slosh-pop-bar" />
          <span class="glim-slosh-pop-bar" />
        </span>
      </span>
      <span class="glim-meter-space-legend glim-num" aria-hidden="true">
        <span>{{ spaceView.used }}</span>
        <span>{{ spaceView.free }}</span>
      </span>
    </span>
  </template>
  <span v-else-if="shown" :class="['glim-meter-row', `glim-meter-row--${size}`]">
    <span
      data-glim="Meter"
      v-bind="$attrs"
      :ref="(el) => (bubble.trigger.value = el as HTMLElement | null)"
      :role="busy ? 'progressbar' : 'meter'"
      :aria-label="label"
      :aria-valuemin="busy ? undefined : 0"
      :aria-valuemax="busy ? undefined : 100"
      :aria-valuenow="view.percent ?? undefined"
      :aria-valuetext="valueText"
      :aria-busy="busy || undefined"
      :class="view.className"
      @mouseenter="bubble.show"
      @mouseleave="bubble.hide"
    >
      <span class="glim-meter-fill" :style="view.width ? { width: view.width } : undefined" />
    </span>
    <span class="glim-meter-value glim-num" aria-hidden="true">{{ meterFigure(view.percent, figure) }}</span>
    <TipBubble :state="bubble" />
  </span>
  <template v-else>
    <span
      data-glim="Meter"
      v-bind="$attrs"
      :ref="(el) => (bubble.trigger.value = el as HTMLElement | null)"
      :role="busy ? 'progressbar' : 'meter'"
      :aria-label="label"
      :aria-valuemin="busy ? undefined : 0"
      :aria-valuemax="busy ? undefined : 100"
      :aria-valuenow="view.percent ?? undefined"
      :aria-valuetext="valueText"
      :aria-busy="busy || undefined"
      :class="view.className"
      @mouseenter="bubble.show"
      @mouseleave="bubble.hide"
    >
      <span class="glim-meter-fill" :style="view.width ? { width: view.width } : undefined" />
    </span>
    <TipBubble :state="bubble" />
  </template>
</template>
