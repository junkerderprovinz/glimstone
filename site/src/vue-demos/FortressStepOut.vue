<script setup lang="ts">
import { ref } from "vue";
import { Fortress, FortressPairing } from "@glimstone/vue";
import { fortressTextEn as text } from "@glimstone/core";
import { APPS, HOME, household, PERMISSIONS } from "../fortressData";

// An app that pairing put in the fortress: it steps out on the pairing card and
// comes back there or in the Instances tab, without the phrase.
const out = ref(false);
const answers = household(
  () => {},
  () => PERMISSIONS,
  () => {},
);
const step = (next: boolean) => async () => {
  await new Promise((done) => setTimeout(done, 300));
  out.value = next;
  return { ok: true };
};
</script>

<template>
  <div class="fortress-demo">
    <FortressPairing :text="text" lang="en" :app="HOME" :stepped-out="out" :on-step-out="step(true)" :on-rejoin="step(false)" />
    <Fortress
      :text="text"
      lang="en"
      :app="HOME"
      :joined="!out"
      :stepped-out="out"
      :apps="APPS"
      :permissions="PERMISSIONS"
      :on-permission="answers.onPermission"
      :on-join="answers.onJoin"
      :on-rejoin="step(false)"
    />
  </div>
</template>
