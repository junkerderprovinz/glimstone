<script setup lang="ts">
import { ref } from "vue";
import { HueChoice } from "@glimstone/vue";

const colour = ref<string | undefined>();
</script>

<template>
  <div style="display: grid; gap: 12px">
    <HueChoice v-model="colour" label="Colour" />
    <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{{ colour ?? "none" }}</p>
  </div>
</template>
