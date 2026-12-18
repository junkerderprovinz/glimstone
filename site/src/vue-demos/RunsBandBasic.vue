<script setup lang="ts">
import { RunsBand } from "@glimstone/vue";
import { bandDays, bandLatest } from "../runsData";
</script>

<template>
  <div style="width: 100%; max-width: 720px">
    <RunsBand :days="bandDays()" :latest="bandLatest()" />
  </div>
</template>
