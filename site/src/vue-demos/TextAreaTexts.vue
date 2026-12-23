<script setup lang="ts">
import { ref } from "vue";
import { Card, TextArea } from "@glimstone/vue";
import { PATTERNS, patternError } from "../patternData";

const text = ref("");
</script>

<template>
  <div style="width: 100%; max-width: 480px; padding-top: 12px">
    <Card :title="PATTERNS.label">
      <TextArea v-model="text" :label="PATTERNS.label" mono rows="3" :intro="PATTERNS.intro" :placeholder="PATTERNS.example" :hint="PATTERNS.hint" :error="patternError(text)" />
    </Card>
  </div>
</template>
