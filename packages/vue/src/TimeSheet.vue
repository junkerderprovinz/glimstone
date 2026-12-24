<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { attachTimeWheels, type TimePickerText, type TimeSegmentValue, type TimeWheels } from "@glimstone/core";
import { IconCheck } from "./glyphs";
import Sheet from "./Sheet.vue";
import type { WindowAction } from "./windowParts";

// The sheet a press into a time field opens on a phone: a wheel for each
// segment, and the time changes only on Apply.
const props = defineProps<{
  title: string;
  words: TimePickerText;
  values: TimeSegmentValue[];
  /** The segment whose wheel takes the focus. */
  focus: number;
  minuteStep: number;
}>();
const emit = defineEmits<{ apply: [values: TimeSegmentValue[]]; close: [] }>();

const root = ref<HTMLDivElement | null>(null);
let wheels: TimeWheels | undefined;
onMounted(() => (wheels = attachTimeWheels(root.value!, props.values, props.focus, props.minuteStep)));
onBeforeUnmount(() => wheels?.detach());

const halves = computed(() => (props.values.length > 2 ? [props.words.start, props.words.end] : [undefined]));
const actions = computed<WindowAction[]>(() => [
  { label: props.words.apply, labelKey: "apply", glyph: IconCheck, primary: true, onClick: () => emit("apply", wheels!.values()) },
]);
</script>

<template>
  <Sheet open :title="title" :text="{ cancel: words.cancel, close: words.cancel }" :actions="actions" @close="emit('close')">
    <div ref="root" class="glim-time-wheels">
      <div v-for="(name, i) in halves" :key="i" :role="name && 'group'" :aria-label="name" class="glim-time-wheels-half">
        <span v-if="name" class="glim-time-wheels-name" aria-hidden="true">{{ name }}</span>
        <div class="glim-time-wheels-pair">
          <div class="glim-time-wheel-slot"><div role="listbox" tabindex="0" :aria-label="words.hour" class="glim-time-wheel" /></div>
          <span class="glim-time-colon" aria-hidden="true">:</span>
          <div class="glim-time-wheel-slot"><div role="listbox" tabindex="0" :aria-label="words.minute" class="glim-time-wheel" /></div>
        </div>
      </div>
    </div>
  </Sheet>
</template>
