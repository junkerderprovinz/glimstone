<script setup lang="ts">
import { computed } from "vue";
import { statusSummaryView, type StatusSummaryTone } from "@glimstone/core";
import Button from "./Button.vue";
import { IconForward, MarkSvg } from "./glyphs";
import type { StatusNeed, StatusTile } from "./windowParts";

// The state of things at the top of an overview: one sentence with its mark,
// and under it only what wants something from the person, each count with its
// action (rule 33). It takes the place of a grid of tiles that count zeros.
// With `tiles` it is one card, and each count that wants something is a large
// tile beside the sentence.
const props = defineProps<{
  /** How things stand. A summary that says `ok` while something waits shows the warning's mark. */
  tone: StatusSummaryTone;
  /** The one sentence, such as "Documents needs a look" or "All is well". */
  title: string;
  /** A quiet line under it, such as when the last run was and when the next one is. */
  detail?: string;
  /** The one place that holds everything the sentence is about, such as the Instances page, as a quiet button at its end. */
  action?: StatusNeed["action"];
  /** What waits for the person. A count of zero is left out, and with none the sentence stands alone. */
  needs?: StatusNeed[];
  /** Draws the summary as one card with a large tile for each need beside the sentence, for an overview whose few counts are its point. */
  tiles?: boolean;
  /** The tiles that stand while nothing waits, such as how many jobs are in order and when the last run ended. */
  calm?: StatusTile[];
}>();
const view = computed(() => statusSummaryView(props.tone, props.needs, props.calm));
</script>

<template>
  <div v-if="tiles" data-glim="StatusSummary" :data-tone="view.tone" class="glim-status-summary glim-status-summary--tiles glim-card">
    <div class="glim-status-summary-body">
      <div class="glim-status-summary-line">
        <span class="glim-status-summary-mark" aria-hidden="true"><MarkSvg :mark="view.mark" /></span>
        <div>
          <p class="glim-status-summary-title">{{ title }}</p>
          <p v-if="detail" class="glim-status-summary-detail">{{ detail }}</p>
        </div>
        <Button v-if="action" tone="subtle" :label="action.label" :label-key="action.labelKey" :glyph="action.glyph" :disabled="action.disabled" :title="action.tip" @click="action.onClick()" />
      </div>
      <ul v-if="view.tiles.length > 0" class="glim-status-summary-tiles">
        <li v-for="tile in view.tiles" :key="tile.label">
          <component
            :is="tile.action ? 'button' : 'div'"
            :type="tile.action ? 'button' : undefined"
            class="glim-status-tile"
            :data-tone="tile.tone"
            :disabled="tile.action?.disabled"
            @click="tile.action?.onClick()"
          >
            <span class="glim-status-tile-figure glim-num">{{ tile.figure }}</span>
            <span class="glim-status-tile-label">{{ tile.label }}</span>
            <span v-if="tile.action" class="glim-status-tile-action">{{ tile.action.label }}<IconForward /></span>
            <span v-else-if="tile.note" class="glim-status-tile-note">{{ tile.note }}</span>
          </component>
        </li>
      </ul>
    </div>
  </div>
  <div v-else data-glim="StatusSummary" :data-tone="view.tone" class="glim-status-summary">
    <div class="glim-status-summary-line">
      <span class="glim-status-summary-mark" aria-hidden="true"><MarkSvg :mark="view.mark" /></span>
      <div>
        <p class="glim-status-summary-title">{{ title }}</p>
        <p v-if="detail" class="glim-status-summary-detail">{{ detail }}</p>
      </div>
      <Button v-if="action" tone="subtle" :label="action.label" :label-key="action.labelKey" :glyph="action.glyph" :disabled="action.disabled" :title="action.tip" @click="action.onClick()" />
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
