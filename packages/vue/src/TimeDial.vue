<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import { DIAL, anchorName, attachDial, dialAngle, dialInner, dialMarks, floatBeside, nearestTurn, type ClockFace } from "@glimstone/core";

// The clock face over a time field, a pointer aid on top of the segments: it
// floats beside the field without the focus and is hidden from a screen
// reader, since the segments it edits are the controls.
const props = defineProps<{ anchor: HTMLElement; face: ClockFace; value: number | null; minuteStep: number }>();
const emit = defineEmits<{ point: [value: number, done: boolean]; turn: [delta: 1 | -1]; close: [] }>();

const panel = ref<HTMLElement | null>(null);
const plate = ref<SVGSVGElement | null>(null);
const name = anchorName(useId() ?? "dial");
const middle = DIAL.size / 2;
const marks = computed(() => dialMarks(props.face));
// The hand keeps the turn it stands at, so the next value is reached the short way round.
const turned = computed<number>((before = 0) => (props.value === null ? before : nearestTurn(before, dialAngle(props.face, props.value))));
const reach = computed(() => (props.value !== null && dialInner(props.face, props.value) ? DIAL.inner : DIAL.outer));
const between = computed(() => !marks.value.some((m) => m.value === props.value));
let stop: (() => void)[] = [];

onMounted(() => {
  stop = [
    floatBeside(panel.value!, props.anchor, name, () => emit("close")),
    attachDial(plate.value!, {
      face: () => props.face,
      step: () => props.minuteStep,
      point: (value, done) => emit("point", value, done),
      turn: (delta) => emit("turn", delta),
    }),
  ];
});
onBeforeUnmount(() => stop.forEach((s) => s()));
</script>

<template>
  <div ref="panel" popover="manual" aria-hidden="true" :data-face="face" class="glim-popover glim-time-dial">
    <svg ref="plate" :viewBox="`0 0 ${DIAL.size} ${DIAL.size}`">
      <circle class="glim-time-dial-plate" :cx="middle" :cy="middle" :r="middle" />
      <g v-if="value !== null" class="glim-time-dial-hand" :data-value="value" :style="{ transform: `rotate(${turned}deg)` }">
        <line :x1="middle" :y1="middle" :x2="middle" :y2="middle - reach" />
        <circle :cx="middle" :cy="middle - reach" :r="reach === DIAL.inner ? 14 : 16" />
        <circle v-if="between" class="glim-time-dial-dot" :cx="middle" :cy="middle - reach" r="2" />
      </g>
      <circle class="glim-time-dial-hub" :cx="middle" :cy="middle" r="3" />
      <g :key="face" class="glim-time-dial-marks">
        <g
          v-for="m in marks"
          :key="m.value"
          class="glim-time-dial-mark"
          :data-value="m.value"
          :data-inner="m.inner ? '' : undefined"
          :data-chosen="m.value === value ? '' : undefined"
        >
          <text :x="m.x" :y="m.y">{{ m.text }}</text>
        </g>
      </g>
    </svg>
  </div>
</template>
