<script setup lang="ts">
import { restoreNotices } from "@glimstone/core";
import { Button, Card, Notice, useDismissed } from "@glimstone/vue";

const dismissed = useDismissed("no-password");
</script>

<template>
  <div style="width: 100%; max-width: 480px; padding-top: 12px">
    <Card title="Sign-in">
      <Notice v-if="!dismissed" tone="warn" @dismiss="dismissed = true">No sign-in password is set, so anyone on your network can open this page.</Notice>
      <div>
        <Button label="Show hidden notices again" :label-key="null" tone="subtle" :disabled="!dismissed" @click="restoreNotices()" />
      </div>
    </Card>
  </div>
</template>
