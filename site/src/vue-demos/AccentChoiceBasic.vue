<script setup lang="ts">
import { ref } from "vue";
import { AccentChoice } from "@glimstone/vue";

const accent = ref<string | undefined>();
</script>

<template>
  <div style="display: grid; gap: 12px">
    <AccentChoice v-model="accent" label="Accent" />
    <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{{ accent ?? "default" }}</p>
  </div>
</template>
