<script setup lang="ts">
import { SavedSpace } from "@glimstone/vue";
import { SERVERS, TOGETHER } from "../savedSpaceData";
</script>

<template>
  <div style="width: 100%; max-width: 480px">
    <SavedSpace :parts="SERVERS" :together="TOGETHER" />
  </div>
</template>
