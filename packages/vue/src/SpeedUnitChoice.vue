<script setup lang="ts">
import { speedUnitItems, type SpeedUnit, type SpeedUnitText } from "@glimstone/core";
import FieldRow from "./FieldRow.vue";
import Selector from "./Selector.vue";

// The row of an app's Look page, under the language, that picks what speeds
// are shown in ("The speed unit" in the design language). The app keeps the
// choice and hands it to formatRate and to every RateField.
defineProps<{
  /** `componentText(lang).speedUnit`, or the app's own words. */
  text: SpeedUnitText;
}>();
const model = defineModel<SpeedUnit>({ required: true });
</script>

<template>
  <FieldRow data-glim="SpeedUnitChoice" :label="text.label" :hint="text.info">
    <Selector v-model="model" inline activation="manual" :items="speedUnitItems(text)" />
  </FieldRow>
</template>
