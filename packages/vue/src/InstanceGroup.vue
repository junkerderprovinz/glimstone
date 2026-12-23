<script setup lang="ts">
import { computed } from "vue";
import { DESKTOP_QUERY } from "@glimstone/core";
import Card from "./Card.vue";
import { useMedia } from "./useMedia";

// The instance cards of an app: gathered on one card with a section badge, or
// each for itself on the Instances page of a wide window.
const props = withDefaults(
  defineProps<{
    /** The section's name, such as "Instances". On its own page of a wide window a screen reader alone hears it. */
    title: string;
    /** What the instances are, drawn as an "(i)" in the section's badge. */
    hint?: string;
    /** Where the group stands. On the instances' own page a wide window has the page to name them, so each card stands alone there. */
    place?: "overview" | "page";
    /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
    sidebar?: boolean;
    /** The group's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
  }>(),
  { place: "overview", sidebar: undefined },
);
const media = useMedia(DESKTOP_QUERY);
const wide = computed(() => props.sidebar ?? media.value);
</script>

<template>
  <div v-if="place === 'page' && wide" data-glim="InstanceGroup" class="glim-instance-grid">
    <h2 class="glim-sr-only">{{ title }}</h2>
    <slot />
  </div>
  <Card v-else data-glim="InstanceGroup" :title="title" :hint="hint" :hue-index="hueIndex">
    <div class="glim-instance-grid"><slot /></div>
  </Card>
</template>
