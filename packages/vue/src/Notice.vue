<script setup lang="ts">
import { computed } from "vue";
import { leaveInPlace, leavingRef, MARKS, NOTICE_TEXT, type NoticeText, type NoticeTone } from "@glimstone/core";
import { MarkSvg } from "./glyphs";

// A sentence inside a card on the soft wash of a state hue, in the default
// slot, with one button under it at most in the `action` slot. See "Notices"
// in the design language. With a dismiss listener its first line ends in a
// cross. The app takes the notice away when the cross is pressed, and
// useDismissed keeps it away on the device. Taken away, it folds and what
// stood under it moves up.
const props = withDefaults(
  defineProps<{
    /** The state hue it lies on (rule 4). */
    tone?: NoticeTone;
    /** The cross's name, `componentText(lang).notice` for the app's language. */
    text?: Partial<NoticeText>;
    /** Draws the cross that dismisses the notice, and runs when it is pressed. */
    onDismiss?: () => void;
  }>(),
  { tone: "neutral" },
);
const words = computed(() => ({ ...NOTICE_TEXT, ...props.text }));
const leave = leavingRef(leaveInPlace);
</script>

<template>
  <div :ref="leave" data-glim="Notice" :class="['glim-notice', `glim-notice--${tone}`]">
    <p class="glim-notice-text"><slot /></p>
    <div v-if="$slots.action" class="glim-notice-action"><slot name="action" /></div>
    <button v-if="onDismiss" type="button" :aria-label="words.dismiss" class="glim-btn-bare glim-notice-dismiss" @click="onDismiss">
      <MarkSvg :mark="MARKS.dismiss" />
    </button>
  </div>
</template>
