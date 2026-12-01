<script setup lang="ts">
import { ref } from "vue";
import { Button, FieldRow } from "@glimstone/vue";

const reordered = ref(true);
</script>

<template>
  <div style="width: 100%; max-width: 560px">
    <FieldRow v-if="reordered" label="Tile order">
      <Button label="Reset" label-key="reset" @click="reordered = false" />
    </FieldRow>
  </div>
</template>
