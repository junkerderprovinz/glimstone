<script setup lang="ts">
import { ref } from "vue";
import { Button, ConfirmButton, FieldRow, TextField } from "@glimstone/vue";

const reordered = ref(true);
</script>

<template>
  <div style="width: 100%; max-width: 560px">
    <FieldRow v-if="reordered" label="Tile order">
      <Button label="Reset" label-key="reset" @click="reordered = false" />
    </FieldRow>
    <FieldRow label="Share link">
      <TextField width="medium" mono readonly model-value="https://bottich/s/3f9a" />
      <ConfirmButton label="Revoke" label-key="remove" question="Really revoke it?" />
    </FieldRow>
  </div>
</template>
