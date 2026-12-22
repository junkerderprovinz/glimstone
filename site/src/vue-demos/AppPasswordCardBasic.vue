<script setup lang="ts">
import { ref } from "vue";
import { AppPasswordCard } from "@glimstone/vue";
import { demoPassword, KEY_APP, PASSWORD_TEXT } from "../encryptionData";

// An app without a sign-in and without a password yet. The first one can be set,
// changed and removed again.
const store = demoPassword();
const passwordSet = ref(false);
const onPassword = async (current: string, next: string) => {
  const answer = await store(current, next);
  if (!answer) passwordSet.value = next !== "";
  return answer;
};
</script>

<template>
  <div class="signin-tile-demo">
    <AppPasswordCard :password-set="passwordSet" :on-password="onPassword" :text="PASSWORD_TEXT" :app="KEY_APP" />
  </div>
</template>
