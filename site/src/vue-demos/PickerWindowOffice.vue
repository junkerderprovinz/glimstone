<script setup lang="ts">
import { ref } from "vue";
import { Button, PickerWindow } from "@glimstone/vue";
import { OFFICE_ITEMS, OFFICE_TEXT, officeLine } from "../officeData";

const open = ref(false);
const picked = ref<string | null>(null);
function pick(id: string) {
  open.value = false;
  picked.value = id;
}
</script>

<template>
  <div style="display: flex; align-items: center; gap: 12px">
    <Button label="Choose a suite" label-key="add" @click="open = true" />
    <output>{{ officeLine(picked) }}</output>
    <PickerWindow
      v-if="open"
      title="Choose an office suite"
      :items="OFFICE_ITEMS"
      :text="OFFICE_TEXT"
      :search="false"
      @pick="pick"
      @close="open = false"
    />
  </div>
</template>
