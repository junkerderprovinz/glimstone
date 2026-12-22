<script setup lang="ts">
import { ref } from "vue";
import { FieldRow, FieldRowGroup, NumberField, UnitField } from "@glimstone/vue";
import { limitError, timeUnits, type TimeUnit } from "../unitData";

// A job's limits in a group, where the plain number is as wide as the durations.
const amount = ref(8);
const unit = ref<TimeUnit>("hour");
const tries = ref(3);
const pause = ref(30);
const pauseUnit = ref<TimeUnit>("second");
</script>

<template>
  <div class="rate-field-demo">
    <FieldRowGroup>
      <FieldRow label="Time limit">
        <UnitField v-model="amount" v-model:unit="unit" :units="timeUnits(amount)" unit-label="Unit" :error="limitError(amount, unit)" />
      </FieldRow>
      <FieldRow label="Tries">
        <NumberField v-model="tries" :min="1" :max="9" />
      </FieldRow>
      <FieldRow label="Pause between tries">
        <UnitField v-model="pause" v-model:unit="pauseUnit" :units="timeUnits(pause)" unit-label="Unit" />
      </FieldRow>
    </FieldRowGroup>
  </div>
</template>
