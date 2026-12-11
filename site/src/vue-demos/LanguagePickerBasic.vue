<script setup lang="ts">
import { ref } from "vue";
import { FieldRow, LanguagePicker, RegionPicker } from "@glimstone/vue";
import { REGION_LANG, REGION_WANTED } from "../regionData";

const language = ref("en");
const region = ref("");
</script>

<template>
  <div style="display: grid; gap: 12px; width: 100%; max-width: 480px">
    <FieldRow label="Language">
      <LanguagePicker v-model="language" width="hug" />
    </FieldRow>
    <FieldRow label="Region" hint="How dates, times and numbers are written.">
      <RegionPicker v-model="region" :lang="REGION_LANG" :wanted="REGION_WANTED" width="hug" />
    </FieldRow>
    <p data-hook="said" style="margin: 0; color: var(--stone-text-sub)">{{ language }}</p>
  </div>
</template>
