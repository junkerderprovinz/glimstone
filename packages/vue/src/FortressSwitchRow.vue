<script setup lang="ts">
import { computed } from "vue";
import { othersLine, type FortressApp, type FortressText } from "@glimstone/core";
import FieldRow from "./FieldRow.vue";
import Toggle from "./Toggle.vue";

// The switch for the other apps as a row of the fortress card. It reports a
// flip with `change` and shows what `on` says, so the app keeps the state.
const props = defineProps<{
  text: FortressText;
  lang: string;
  /** The other apps of the fortress, counted in the line under the name. */
  apps: FortressApp[];
  /** Whether the other apps show. */
  on: boolean;
}>();
const emit = defineEmits<{ change: [on: boolean] }>();
const line = computed(() => othersLine(props.text, props.lang, props.apps));
</script>

<template>
  <FieldRow data-glim="FortressSwitchRow" :label="text.showOthers" :hint="text.about">
    <template #label>
      <span class="glim-fortress-switch-text">
        <span class="glim-fortress-switch-name">{{ text.showOthers }}</span>
        <span class="glim-fortress-sub">{{ line }}</span>
      </span>
    </template>
    <Toggle :model-value="on" :label="text.showOthers" hide-label data-fortress="others" @update:model-value="emit('change', $event)" />
  </FieldRow>
</template>
