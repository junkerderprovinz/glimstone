<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { SHEET_QUERY, TIME_PICKER_TEXT, dialSegment, faceOf, mediaMatches, stepSegment, timeKey, timeWheel, wheelSegments, type TimePickerText, type TimeSegmentValue } from "@glimstone/core";
import { useFieldName } from "./fieldName";
import TimeDial from "./TimeDial.vue";
import TimeSegment from "./TimeSegment.vue";
import TimeSheet from "./TimeSheet.vue";

// The field TimePicker and TimeRangePicker share: one or two times, each two
// segments, whose keys, wheel, clock face and phone sheet come from
// timePicker.ts in the core.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
  label?: string;
  values: TimeSegmentValue[];
  minuteStep?: number;
  disabled?: boolean;
  text?: Partial<TimePickerText>;
}>();
const emit = defineEmits<{ values: [values: TimeSegmentValue[]] }>();

const fieldName = useFieldName(() => props.label);
const words = computed(() => ({ ...TIME_PICKER_TEXT, ...props.text }));
const range = computed(() => props.values.length > 2);
const root = ref<HTMLDivElement | null>(null);
// The segment the clock face edits while it is open.
const dial = ref<number | null>(null);
// The segment whose wheel takes the focus while the sheet is open.
const sheet = ref<number | null>(null);
let typed = "";
// Wheel notches come faster than the parent hands the values back, so each
// counts on from the values handed out last.
let now = props.values;
watch(
  () => props.values,
  (values) => (now = values),
  { flush: "sync" },
);
function hand(values: TimeSegmentValue[]) {
  now = values;
  emit("values", values);
}

const segments = () => [...root.value!.querySelectorAll<HTMLElement>(".glim-time-seg")];

function focus(at: number) {
  typed = "";
  segments()[at]?.focus();
}

function onKeyDown(at: number, e: KeyboardEvent) {
  if (props.disabled) return;
  const result = timeKey(props.values, at, e.key, typed, props.minuteStep ?? 1);
  if (!result) return;
  e.preventDefault();
  if (result.values.some((v, i) => v !== props.values[i])) emit("values", result.values);
  if (result.focus !== at) focus(result.focus);
  else typed = result.buffer;
}

// A press beside the segments counts for the hours, as on a text field's padding.
function pressed(e: MouseEvent) {
  const target = e.target as HTMLElement;
  const segment = target.closest<HTMLElement>(".glim-time-seg");
  const half = target.closest(".glim-time-half");
  return dialSegment(segment ? segments().indexOf(segment) : null, half ? [...root.value!.querySelectorAll(".glim-time-half")].indexOf(half) : null);
}

function onMouseDown(e: MouseEvent) {
  if (props.disabled) return;
  const at = pressed(e);
  if (!(e.target as HTMLElement).closest(".glim-time-seg")) {
    e.preventDefault();
    focus(at);
  }
  if (!mediaMatches(SHEET_QUERY)) dial.value = at;
}

function onClick(e: MouseEvent) {
  if (!props.disabled && mediaMatches(SHEET_QUERY)) sheet.value = pressed(e);
}

function onFocusOut(e: FocusEvent) {
  if (!root.value!.contains(e.relatedTarget as Node | null)) dial.value = null;
}

function setSegment(at: number, value: number) {
  if (now[at] !== value) hand(now.map((v, i) => (i === at ? value : v)));
}

function onPoint(value: number, done: boolean) {
  const at = dial.value!;
  setSegment(at, value);
  if (!done) return;
  if (at % 2 === 0) focus(at + 1);
  else dial.value = null;
}

function onTurn(delta: 1 | -1) {
  const at = dial.value!;
  setSegment(at, stepSegment(now[at] ?? null, at, delta, at % 2 === 1 ? (props.minuteStep ?? 1) : 1));
}

let unwheel: (() => void) | undefined;
onMounted(() => {
  unwheel = wheelSegments(root.value!, (at, deltaY) => {
    const next = props.disabled ? null : timeWheel(now, at, deltaY, props.minuteStep ?? 1);
    if (next) hand(next);
    return next !== null;
  });
});
onBeforeUnmount(() => unwheel?.());

const segment = (at: number) => ({
  at,
  value: props.values[at] ?? null,
  label: at % 2 === 0 ? words.value.hour : words.value.minute,
  disabled: props.disabled,
  editing: dial.value === at,
  onKeydown: (e: KeyboardEvent) => onKeyDown(at, e),
  onFocus: () => {
    typed = "";
    if (dial.value !== null) dial.value = at;
  },
});
</script>

<template>
  <div
    v-bind="$attrs"
    ref="root"
    role="group"
    :aria-label="fieldName"
    :data-disabled="disabled ? '' : undefined"
    class="glim-time"
    @mousedown="onMouseDown"
    @click="onClick"
    @focusout="onFocusOut"
  >
    <template v-if="range">
      <template v-for="first in [0, 2]" :key="first">
        <span v-if="first > 0" class="glim-time-to" aria-hidden="true">{{ words.to }}</span>
        <span role="group" :aria-label="first === 0 ? words.start : words.end" class="glim-time-half">
          <TimeSegment v-bind="segment(first)" />
          <span class="glim-time-colon" aria-hidden="true">:</span>
          <TimeSegment v-bind="segment(first + 1)" />
        </span>
      </template>
    </template>
    <template v-else>
      <TimeSegment v-bind="segment(0)" />
      <span class="glim-time-colon" aria-hidden="true">:</span>
      <TimeSegment v-bind="segment(1)" />
    </template>
    <TimeDial
      v-if="dial !== null"
      :anchor="root!"
      :face="faceOf(dial)"
      :value="values[dial] ?? null"
      :minute-step="minuteStep ?? 1"
      @point="onPoint"
      @turn="onTurn"
      @close="dial = null"
    />
    <slot />
  </div>
  <TimeSheet
    v-if="sheet !== null"
    :title="fieldName ?? ''"
    :words="words"
    :values="values"
    :focus="sheet"
    :minute-step="minuteStep ?? 1"
    @apply="hand"
    @close="sheet = null"
  />
</template>
