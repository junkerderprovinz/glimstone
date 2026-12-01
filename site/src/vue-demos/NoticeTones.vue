<script setup lang="ts">
import { ref } from "vue";
import { Button, Card, Notice } from "@glimstone/vue";

const gone = ref<string[]>([]);
const shown = (key: string) => !gone.value.includes(key);
const dismiss = (key: string) => (gone.value = [...gone.value, key]);
</script>

<template>
  <div style="width: 100%; max-width: 480px; padding-top: 12px">
    <Card title="Web access">
      <Notice v-if="shown('password')" tone="warn" @dismiss="dismiss('password')">
        No sign-in password is set, so anyone on your network can open this page.
        <template #action><Button label="Set a password" :label-key="null" tone="subtle" /></template>
      </Notice>
      <Notice v-if="shown('token')" @dismiss="dismiss('token')">A new token is shown only once, so copy it before you leave this page.</Notice>
      <Notice v-if="shown('certificate')" tone="ok" @dismiss="dismiss('certificate')">The certificate was renewed and is good for another 90 days.</Notice>
      <Notice v-if="shown('reach')" tone="fail" @dismiss="dismiss('reach')">
        The last test could not reach this address from outside your network.
        <template #action><Button label="Test again" :label-key="null" tone="subtle" /></template>
      </Notice>
      <div v-if="gone.length > 0">
        <Button label="Show hidden notices again" :label-key="null" tone="subtle" @click="gone = []" />
      </div>
    </Card>
  </div>
</template>
