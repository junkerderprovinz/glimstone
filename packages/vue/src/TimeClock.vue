<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { clockColumn, clockColumnKey, clockIndex, segmentText, showChosen, type TimePickerText, type TimeSegmentValue } from "@glimstone/core";
import { IconCheck, IconClock } from "./glyphs";
import Popover from "./Popover.vue";

// The clock button at the end of one time and the clock it opens: the hours
// and the minutes on the step's grid, each a listbox. An hour picked keeps the
// clock open for the minutes, and a minute picked closes it.
const props = defineProps<{ first: number; values: TimeSegmentValue[]; minuteStep: number; disabled: boolean; words: TimePickerText }>();
const emit = defineEmits<{ values: [values: TimeSegmentValue[]] }>();

const open = ref(false);
const button = ref<HTMLButtonElement | null>(null);
const active = ref([0, 0]);
const lists: (HTMLElement | null)[] = [];
const columns = computed(() => [clockColumn(props.first), clockColumn(props.first + 1, props.minuteStep)]);
// A press on the button while the clock is open closes it on the way down,
// so the click that follows must not open it again.
let pressedOpen = false;

watch(open, (now) => {
  if (now) requestAnimationFrame(() => lists.forEach((list) => list && showChosen(list)));
});

function show() {
  active.value = columns.value.map((options, c) => clockIndex(options, props.values[props.first + c] ?? null));
  open.value = true;
}

function onButtonKey(e: KeyboardEvent) {
  pressedOpen = false;
  if (e.key === "ArrowDown" && !open.value) {
    e.preventDefault();
    show();
  }
}

function onButtonClick() {
  const closing = pressedOpen || open.value;
  pressedOpen = false;
  if (closing) open.value = false;
  else show();
}

function focusOption(c: number, i: number) {
  active.value = active.value.map((at, k) => (k === c ? i : at));
  (lists[c]?.children[i] as HTMLElement | undefined)?.focus();
}

function pick(c: number, i: number, byKey: boolean) {
  const next = props.values.map((v, k) => (k === props.first + c ? columns.value[c]![i]! : v));
  if (next[props.first + c] !== props.values[props.first + c]) emit("values", next);
  active.value = active.value.map((at, k) => (k === c ? i : at));
  if (c === 1) {
    button.value?.focus();
    open.value = false;
  } else if (byKey) focusOption(1, active.value[1]!);
}

function onColumnKey(c: number, e: KeyboardEvent) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    pick(c, active.value[c]!, true);
  } else if ((e.key === "ArrowRight" && c === 0) || (e.key === "ArrowLeft" && c === 1)) {
    e.preventDefault();
    focusOption(1 - c, active.value[1 - c]!);
  } else {
    const to = clockColumnKey(columns.value[c]!.length, active.value[c]!, e.key);
    if (to === null) return;
    e.preventDefault();
    focusOption(c, to);
  }
}
</script>

<template>
  <button
    ref="button"
    type="button"
    :aria-label="words.pick"
    aria-haspopup="dialog"
    :aria-expanded="open"
    :disabled="disabled"
    class="glim-time-pick"
    @pointerdown="pressedOpen = open"
    @keydown="onButtonKey"
    @click="onButtonClick"
  >
    <IconClock />
  </button>
  <Popover :open="open" :anchor="button" :label="words.pick" class="glim-time-panel" @close="open = false">
    <div
      v-for="(options, c) in columns"
      :key="c"
      :ref="(el) => (lists[c] = el as HTMLElement | null)"
      role="listbox"
      :aria-label="c === 0 ? words.hour : words.minute"
      class="glim-time-column"
      @keydown="onColumnKey(c, $event)"
    >
      <div
        v-for="(value, i) in options"
        :key="value"
        role="option"
        :aria-selected="values[first + c] === value"
        :tabindex="i === active[c] ? 0 : -1"
        class="glim-time-option"
        @click="pick(c, i, false)"
      >
        {{ segmentText(value) }}<span class="glim-select-check" :data-state="values[first + c] === value ? 'checked' : undefined"><IconCheck /></span>
      </div>
    </div>
  </Popover>
</template>
