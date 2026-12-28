<script setup lang="ts">
import InfoBubble from "./InfoBubble.vue";

// The head of a window that asks: the picture on its band, the question under
// it with its (i), and one quieter line. A picture that stands for the title
// (`named`) leaves the heading to screen readers and the (i) to the line.
defineProps<{ id: string; subId?: string; named?: boolean; title: string; sub?: string; hint?: string }>();
</script>

<template>
  <div class="glim-window-picture" aria-hidden="true"><slot name="picture" /></div>
  <div class="glim-window-ask">
    <div class="glim-window-question-row">
      <h2 :id="id" :class="['glim-window-question', named && 'glim-window-question--drawn']"><slot>{{ title }}</slot></h2>
      <InfoBubble v-if="hint && !named" :tip="hint" />
    </div>
    <p v-if="sub" :id="subId" class="glim-window-sub">
      {{ sub }}
      <span v-if="hint && named" class="glim-window-sub-hint"><InfoBubble :tip="hint" /></span>
    </p>
  </div>
</template>
