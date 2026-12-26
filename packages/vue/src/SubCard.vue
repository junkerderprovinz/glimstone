<script setup lang="ts">
import { useId } from "vue";
import InfoBubble from "./InfoBubble.vue";

// A titled group inside a card or a window, filled with cards and lying on the
// card without them, in place of a card inside a card or a fold-out. The `end`
// slot stands at the end of the title's line.
defineProps<{
  /** The group's name, a title above its content. */
  title?: string;
  /** One line on what the group does, drawn as an "(i)" beside the title. */
  hint?: string;
}>();
const titleId = useId();
</script>

<template>
  <section data-glim="SubCard" :data-glim-title="title" :class="['glim-subcard', { 'glim-subcard--titled': title }]" :aria-labelledby="title ? titleId : undefined">
    <!-- The id is on the words alone, or the bubble's text would join the
         group's name. -->
    <div v-if="title || $slots.end" class="glim-subcard-head">
      <h3 v-if="title" class="glim-subcard-title">
        <span :id="titleId">{{ title }}</span><InfoBubble v-if="hint" :tip="hint" />
      </h3>
      <div v-if="$slots.end" class="glim-subcard-end"><slot name="end" /></div>
    </div>
    <slot />
  </section>
</template>
