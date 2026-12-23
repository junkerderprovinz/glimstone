<script setup lang="ts">
import { useTipBubble } from "./tipBubble";
import InfoMark from "./InfoMark.vue";
import TipBubble from "./TipBubble.vue";

// A neutral (i) beside a label that shows a short help text on hover and
// keyboard focus. Explanations live here rather than as a permanent grey
// paragraph under the control. The icon never takes the accent, which means
// "active". `onAccent` is for an icon inside a filled accent badge such as a
// card heading.
const props = withDefaults(defineProps<{ tip: string; onAccent?: boolean }>(), { onAccent: false });
const bubble = useTipBubble(() => props.tip, undefined, { kind: "info" });
</script>

<template>
  <!-- Inside a <label>, a click on a span is forwarded to the label's field,
       which takes focus and closes the bubble at once; preventing the default
       keeps the focus the span took on mousedown. -->
  <span
    data-glim="InfoBubble"
    :ref="(el) => (bubble.trigger.value = el as HTMLElement | null)"
    role="img"
    :aria-label="tip"
    :aria-describedby="bubble.describedBy.value"
    tabindex="0"
    :class="onAccent ? 'glim-info-icon glim-info-icon--on-accent' : 'glim-info-icon'"
    @mouseenter="bubble.show"
    @mouseleave="bubble.hide"
    @focus="bubble.showOnFocus"
    @blur="bubble.hide"
    @click.prevent
  >
    <InfoMark />
  </span>
  <TipBubble :state="bubble" />
</template>
