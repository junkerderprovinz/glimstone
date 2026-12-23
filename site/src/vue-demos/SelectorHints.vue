<script setup lang="ts">
import { ref } from "vue";
import { Selector } from "@glimstone/vue";
import { HINTED } from "../pagePartsData";

const keep = ref("newest");
</script>

<template>
  <Selector v-model="keep" label="When both sides changed" :items="HINTED" activation="manual" />
</template>
