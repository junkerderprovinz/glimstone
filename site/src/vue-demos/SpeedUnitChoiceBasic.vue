<script setup lang="ts">
import { ref } from "vue";
import { componentText, formatFileSize, formatRate } from "@glimstone/core";
import { FieldRow, RateField, SpeedUnitChoice, type SpeedUnit } from "@glimstone/vue";
import { SPEED_FILE, SPEED_LIMIT, SPEED_NOW } from "../speedData";

// The choice over a running download: its speed and its limit follow, and the
// size of the file stays in bytes.
const text = componentText("en");
const speed = ref<SpeedUnit>("bytes");
const limit = ref(SPEED_LIMIT);
</script>

<template>
  <div class="rate-field-demo">
    <SpeedUnitChoice v-model="speed" :text="text.speedUnit" />
    <FieldRow label="Bandwidth limit">
      <RateField v-model="limit" :speed="speed" :text="text.rateField" />
    </FieldRow>
    <FieldRow label="Download" :value="formatRate(SPEED_NOW, 'en', speed)" />
    <FieldRow label="File" :value="formatFileSize(SPEED_FILE, 'en')" />
  </div>
</template>
