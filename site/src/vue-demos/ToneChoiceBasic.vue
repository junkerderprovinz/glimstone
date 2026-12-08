<script setup lang="ts">
import { ref } from "vue";
import { ToneChoice } from "@glimstone/vue";

const tone = ref<string | undefined>();
</script>

<template>
  <div style="display: grid; gap: 12px">
    <ToneChoice v-model="tone" label="Ground tone" />
    <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{{ tone ?? "accent" }}</p>
  </div>
</template>
