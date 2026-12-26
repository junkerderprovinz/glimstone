<script setup lang="ts">
import { useId } from "vue";
import Card from "./Card.vue";

// One entry of EntryCards. Its card draws no badge, so it reads as part of the
// card above, and its label is a plain line with the `end` slot, such as the
// entry's Remove, at the end of it.
defineProps<{
  /** The entry's name, which also names its group. */
  label: string;
  /** The hue of the card the entries belong to. */
  hueIndex?: number;
}>();
const labelId = useId();
</script>

<template>
  <li>
    <Card data-glim="EntryCard" :data-glim-label="label" :hue-index="hueIndex">
      <div role="group" :aria-labelledby="labelId" class="glim-entry-body">
        <div class="glim-entry-head">
          <span :id="labelId" class="glim-entry-label">{{ label }}</span>
          <div v-if="$slots.end" class="glim-entry-end"><slot name="end" /></div>
        </div>
        <slot />
      </div>
    </Card>
  </li>
</template>
