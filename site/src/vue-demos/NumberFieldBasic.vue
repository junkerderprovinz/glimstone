<script setup lang="ts">
import { ref } from "vue";
import { NumberField } from "@glimstone/vue";

const keep = ref<number | null>(7);
const overdue = ref<number | null>(3);
const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", width: "100%", maxWidth: "360px" };
</script>

<template>
  <div style="display: grid; gap: 12px; width: 100%; max-width: 360px">
    <label :style="row">
      <span>Snapshots to keep</span>
      <NumberField v-model="keep" :min="1" :max="30" />
    </label>
    <label :style="row">
      <span>Overdue after</span>
      <NumberField v-model="overdue" :min="1" :max="365" unit="days" />
    </label>
    <p style="margin: 0; color: var(--stone-text-sub); font-size: 13px">Keeps {{ keep ?? "" }} snapshots.</p>
  </div>
</template>

