<script setup lang="ts">
import { ref } from "vue";
import { FieldRow, UnitField } from "@glimstone/vue";
import { limitError, timeUnits, type TimeUnit } from "../unitData";

// A time limit that starts at five minutes and turns more than seven days down,
// and a pause the app has fixed.
const amount = ref(5);
const unit = ref<TimeUnit>("minute");
</script>

<template>
  <div class="rate-field-demo">
    <FieldRow label="Time limit">
      <UnitField v-model="amount" v-model:unit="unit" :units="timeUnits(amount)" unit-label="Unit" :error="limitError(amount, unit)" />
    </FieldRow>
    <p class="rate-field-said">{{ amount }} {{ unit }}</p>
    <FieldRow label="Pause between tries">
      <UnitField :model-value="30" unit="second" :units="timeUnits(30)" unit-label="Unit" disabled />
    </FieldRow>
  </div>
</template>
