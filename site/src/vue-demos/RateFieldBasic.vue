<script setup lang="ts">
import { ref } from "vue";
import { componentText } from "@glimstone/core";
import { FieldRow, RateField } from "@glimstone/vue";
import { RATE_START, RATE_TIMETABLE, rcloneRate } from "../rateData";

// A transfer limit that starts at 750 kB/s, and one that changes with the time
// of day, the way rclone writes it, until it is set to one limit.
const text = componentText("en").rateField;
const limit = ref(RATE_START);
const timetable = ref<string | undefined>(RATE_TIMETABLE);
const night = ref(0);
</script>

<template>
  <div class="rate-field-demo">
    <FieldRow label="Bandwidth limit">
      <RateField v-model="limit" :text="text" />
    </FieldRow>
    <p class="rate-field-said">rclone: {{ rcloneRate(limit) }}</p>
    <FieldRow label="Night limit">
      <RateField v-model="night" :timetable="timetable" :on-plain="() => (timetable = undefined)" :text="text" />
    </FieldRow>
  </div>
</template>
