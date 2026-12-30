<script setup lang="ts">
import { ref } from "vue";
import { FieldRow, NumberField, TextField } from "@glimstone/vue";

const name = ref("backup-weekly");
const folder = ref("/mnt/user/backups");
const days = ref<number | null>(30);
const copies = ref<number | null>(3);
</script>

<template>
  <div style="display: grid; gap: 8px; width: 100%; max-width: 560px">
    <FieldRow label="Name">
      <TextField v-model="name" />
    </FieldRow>
    <FieldRow label="Folder">
      <TextField v-model="folder" width="wide" mono />
    </FieldRow>
    <FieldRow label="Keep for" short>
      <NumberField v-model="days" min="1" unit="days" />
    </FieldRow>
    <FieldRow label="Copies" short>
      <NumberField v-model="copies" min="1" max="9" />
    </FieldRow>
  </div>
</template>
