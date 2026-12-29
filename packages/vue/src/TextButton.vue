<script setup lang="ts">
import { computed } from "vue";

// Bare words that act, for what a person seldom needs: "Forgot password?" under
// a sign-in form, "Show the log" under a card. It has no box, so it never
// competes with the buttons above it, and its words show in every label mode.
const props = defineProps<{
  label: string;
  /** Makes it a link. A disabled one stays a disabled button. */
  href?: string;
  /** Opens the link in a tab of its own, for a page outside the app. */
  newTab?: boolean;
  /** What it started is still running: it takes no second press. */
  busy?: boolean;
  disabled?: boolean;
}>();
const link = computed(() => !!props.href && !props.disabled && !props.busy);
const own = computed(() =>
  link.value
    ? { href: props.href, ...(props.newTab && { target: "_blank", rel: "noopener noreferrer" }) }
    : { type: "button", disabled: props.disabled || props.busy },
);
</script>

<template>
  <component :is="link ? 'a' : 'button'" data-glim="TextButton" class="glim-text-btn" v-bind="own" :aria-busy="busy || undefined">{{ label }}</component>
</template>
