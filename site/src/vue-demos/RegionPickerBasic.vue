<script setup lang="ts">
import { ref } from "vue";
import { FieldRow, RegionPicker } from "@glimstone/vue";
import { REGION_LANG, REGION_WANTED, regionDate } from "../regionData";

const region = ref("");
</script>

<template>
  <div style="display: grid; gap: 12px; width: 100%; max-width: 480px">
    <FieldRow label="Region" hint="How dates, times and numbers are written.">
      <RegionPicker v-model="region" :lang="REGION_LANG" :wanted="REGION_WANTED" />
    </FieldRow>
    <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{{ region || "auto" }} {{ regionDate(region) }}</p>
  </div>
</template>
