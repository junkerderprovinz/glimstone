<script setup lang="ts">
import { ref } from "vue";
import { SignInCard } from "@glimstone/vue";
import { signInTextEn } from "@glimstone/core";
import logo from "../../../.github/assets/logo.svg?url";

// The page behind an invitation, where the person chooses a first password.
const said = ref("Nothing yet");
const text = { ...signInTextEn, signIn: "Set password" };

async function choose({ password }: { password: string }) {
  said.value = `Welcome, your password has ${password.length} characters`;
  return { ok: true };
}
</script>

<template>
  <div class="signin-demo">
    <SignInCard
      :logo="logo"
      app-name="GlimStone"
      :text="text"
      :label-keys="{ signIn: 'setPassword' }"
      note="Sam invited you. Choose a password to come in."
      new-password
      :auto-focus="false"
      id-prefix="vue-invite"
      :on-sign-in="choose"
    />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
