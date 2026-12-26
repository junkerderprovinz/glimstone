<script setup lang="ts">
import { ref } from "vue";
import { LineColorChoice } from "@glimstone/vue";

const line = ref<string | undefined>();
</script>

<template>
  <div style="display: grid; gap: 12px">
    <LineColorChoice v-model="line" label="Download line" default-value="#20c997" />
    <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{{ line ?? "default" }}</p>
  </div>
</template>
