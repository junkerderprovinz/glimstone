<script setup lang="ts">
import { computed } from "vue";
import { leaveInPlace, leavingRef, MARKS, NOTICE_TEXT, type NoticeText } from "@glimstone/core";
import { MarkSvg } from "./glyphs";

// What a card shows in place of a control when the environment forbids what
// the control would do, such as a passkey on a bare IP address. The reason
// goes in the default slot, so a hostname or a path in it can be marked up,
// and the `action` slot holds what somebody can do from here, never the
// control that was refused. It is a Notice on the warn wash with a title, and
// dismisses the same way.
const props = defineProps<{
  title: string;
  /** The cross's name, `componentText(lang).notice` for the app's language. */
  text?: Partial<NoticeText>;
  /** Draws the cross that dismisses the notice, and runs when it is pressed. */
  onDismiss?: () => void;
}>();
const words = computed(() => ({ ...NOTICE_TEXT, ...props.text }));
const leave = leavingRef(leaveInPlace);
</script>

<template>
  <div :ref="leave" data-glim="UnavailableNotice" :data-glim-title="title" class="glim-notice">
    <p class="glim-notice-title">{{ title }}</p>
    <p class="glim-notice-reason"><slot /></p>
    <div v-if="$slots.action" class="glim-notice-action"><slot name="action" /></div>
    <button v-if="onDismiss" type="button" :aria-label="words.dismiss" class="glim-btn-bare glim-notice-dismiss" @click="onDismiss">
      <MarkSvg :mark="MARKS.dismiss" />
    </button>
  </div>
</template>
