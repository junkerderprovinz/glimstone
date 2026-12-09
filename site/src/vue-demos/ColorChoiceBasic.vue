<script setup lang="ts">
import { ref } from "vue";
import { ColorChoice, FieldRow } from "@glimstone/vue";

const line = ref<string | undefined>();
</script>

<template>
  <div style="display: grid; gap: 12px; width: 100%; max-width: 480px">
    <FieldRow label="Download line">
      <ColorChoice v-model="line" default-value="#1d99f3" />
    </FieldRow>
    <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{{ line ?? "default" }}</p>
  </div>
</template>
