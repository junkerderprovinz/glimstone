<script setup lang="ts">
import { computed, useId } from "vue";
import { DESKTOP_QUERY } from "@glimstone/core";
import Card from "./Card.vue";
import InfoBubble from "./InfoBubble.vue";
import { useMedia } from "./useMedia";

// The instance cards of an app on its Instances page: each for itself where the
// window has the room, gathered on one card with a section badge on a phone.
const props = withDefaults(
  defineProps<{
    /** The section's name, such as "Instances". In a wide window a screen reader alone hears it, unless `headed` is on. */
    title: string;
    /** What the instances are, drawn as an "(i)" in the section's badge or beside its heading. */
    hint?: string;
    /** Whether the window shows the sidebar, and so has the room for cards that stand alone. Left out, it follows the window's width, from 48rem on. */
    sidebar?: boolean;
    /** Shows the title over the cards in a wide window, for a page with several groups. */
    headed?: boolean;
    /** The group's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
  }>(),
  { sidebar: undefined },
);
const media = useMedia(DESKTOP_QUERY);
const wide = computed(() => props.sidebar ?? media.value);
const titleId = useId();
</script>

<template>
  <section v-if="wide && headed" data-glim="InstanceGroup" class="glim-instance-group" :aria-labelledby="titleId">
    <h2 class="glim-instance-heading">
      <span :id="titleId">{{ title }}</span>
      <InfoBubble v-if="hint" :tip="hint" />
    </h2>
    <div class="glim-instance-room">
      <div class="glim-instance-grid"><slot /></div>
    </div>
  </section>
  <div v-else-if="wide" data-glim="InstanceGroup" class="glim-instance-room">
    <h2 class="glim-sr-only">{{ title }}</h2>
    <div class="glim-instance-grid"><slot /></div>
  </div>
  <Card v-else data-glim="InstanceGroup" :title="title" :hint="hint" :hue-index="hueIndex">
    <div class="glim-instance-room">
      <div class="glim-instance-grid"><slot /></div>
    </div>
  </Card>
</template>
