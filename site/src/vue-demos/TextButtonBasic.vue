<script setup lang="ts">
import { ref } from "vue";
import { TextButton } from "@glimstone/vue";

const shown = ref(0);
</script>

<template>
  <TextButton label="Show the log" @click="shown++" />
  <TextButton label="Read the manual" href="https://github.com/junkerderprovinz/glimstone" new-tab />
  <TextButton label="Fetching the log" busy />
  <span data-hook="shown">Shown {{ shown }} times</span>
</template>
