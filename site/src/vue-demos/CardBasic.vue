<script setup lang="ts">
import { ref } from "vue";
import { Badge, Button, Card, Toggle } from "@glimstone/vue";

const nightly = ref(true);
</script>

<template>
  <div style="width: 100%; max-width: 420px; padding-top: 12px">
    <Card title="Schedule" hint="A run missed while the server was off starts once it is back.">
      <template #action>
        <Badge :tone="nightly ? 'ok' : 'neutral'">{{ nightly ? "On" : "Off" }}</Badge>
      </template>
      <div style="display: grid; gap: 16px">
        <Toggle v-model="nightly" label="Run every night" />
        <div style="display: flex; justify-content: flex-end">
          <Button label="Save" label-key="save" tone="accent" />
        </div>
      </div>
    </Card>
  </div>
</template>
