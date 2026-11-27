<script setup lang="ts">
import { computed } from "vue";
import { statusSummaryView, type StatusSummaryTone } from "@glimstone/core";
import Button from "./Button.vue";
import { MarkSvg } from "./glyphs";
import type { StatusNeed } from "./windowParts";

// The state of things at the top of an overview: one sentence with its mark,
// and under it only what wants something from the person, each count with its
// action (rule 33). It takes the place of a grid of tiles that count zeros.
const props = defineProps<{
  /** How things stand. A summary that says `ok` while something waits shows the warning's mark. */
  tone: StatusSummaryTone;
  /** The one sentence, such as "Documents needs a look" or "All is well". */
  title: string;
  /** A quiet line under it, such as when the last run was and when the next one is. */
  detail?: string;
  /** What waits for the person. A count of zero is left out, and with none the sentence stands alone. */
  needs?: StatusNeed[];
}>();
const view = computed(() => statusSummaryView(props.tone, props.needs));
</script>

<template>
  <div data-glim="StatusSummary" :data-tone="view.tone" class="glim-status-summary">
    <div class="glim-status-summary-line">
      <span class="glim-status-summary-mark" aria-hidden="true"><MarkSvg :mark="view.mark" /></span>
      <div>
        <p class="glim-status-summary-title">{{ title }}</p>
        <p v-if="detail" class="glim-status-summary-detail">{{ detail }}</p>
      </div>
    </div>
    <ul v-if="view.needs.length > 0" class="glim-card glim-status-summary-needs">
      <!-- The whole row leads there. The button is its stop for the keyboard, and a press on it reaches the row. -->
      <li v-for="need in view.needs" :key="need.label" class="glim-status-summary-need" @click="need.action.disabled || need.action.onClick()">
        <span class="glim-status-summary-count glim-num" :data-tone="need.tone">{{ need.count }}</span>
        <span class="glim-status-summary-label">{{ need.label }}</span>
        <Button tone="subtle" :label="need.action.label" :label-key="need.action.labelKey" :glyph="need.action.glyph" :disabled="need.action.disabled" />
      </li>
    </ul>
  </div>
</template>
