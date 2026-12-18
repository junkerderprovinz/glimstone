<script setup lang="ts">
import { ref } from "vue";
import { Button, ConfirmButton } from "@glimstone/vue";

const gone = ref(false);
const row = "display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 460px";
</script>

<template>
  <div v-if="gone" :style="row">
    <span role="note">The snapshot is deleted.</span>
    <Button label="Bring it back" :label-key="null" variant="icon" @click="gone = false" />
  </div>
  <div v-else :style="row">
    <span>Snapshot of 1 December</span>
    <ConfirmButton label="Delete" label-key="delete" fit @confirm="gone = true" />
  </div>
</template>
