<script setup lang="ts">
import { ref } from "vue";
import { Button, Selector, Window } from "@glimstone/vue";
import { glyph } from "../vue/glyph";

const STATES = [
  { id: "running", label: "Running" },
  { id: "queued", label: "Waiting" },
  { id: "done", label: "Finished" },
];

const TEXT = { cancel: "Cancel", close: "Close" };
const actions = [{ label: "Apply", labelKey: null, glyph: glyph("IconApply"), primary: true }];

const open = ref(false);
const shown = ref<string[]>([]);
</script>

<template>
  <Button label="Filter the jobs" :label-key="null" @click="open = true" />
  <Window v-if="open" title="Filter the jobs" :text="TEXT" :actions="actions" @close="open = false">
    <div style="display: flex; align-items: center; gap: 12px">
      <Selector v-model="shown" label="Show" select="many" :items="STATES" variant="chip" inline />
      <Button label="Clear" :label-key="null" tone="subtle" :disabled="shown.length === 0" @click="shown = []" />
    </div>
  </Window>
</template>
