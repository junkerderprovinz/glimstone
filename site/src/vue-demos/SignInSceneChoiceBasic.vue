<script setup lang="ts">
import { ref } from "vue";
import { Button, Card, FieldRow, SignInCard, SignInSceneChoice } from "@glimstone/vue";
import { signInTextEn, type SignInScene } from "@glimstone/core";
import { GLIMSTONE_MARK } from "../signInMark";
import logo from "../../../.github/assets/logo.svg?url";

// "letmein" signs in, and anything else is refused.
const scene = ref<SignInScene>("paper");
const inside = ref(false);

async function signIn({ password }: { password: string }) {
  if (password !== "letmein") return { error: "That password is not right" };
  inside.value = true;
  return { ok: true };
}
</script>

<template>
  <div class="scene-demo">
    <Card title="Look">
      <FieldRow label="Sign-in screen">
        <SignInSceneChoice v-model="scene" :mark="GLIMSTONE_MARK" />
      </FieldRow>
    </Card>
    <div class="scene-demo-page">
      <div v-if="inside" class="scene-demo-app">
        <Button label="Sign out" label-key="signOut" @click="inside = false" />
      </div>
      <SignInCard v-else :scene="scene" :mark="GLIMSTONE_MARK" :logo="logo" app-name="GlimStone" :text="signInTextEn" reset :auto-focus="false" :on-sign-in="signIn" :on-ask-code="async () => ({ ok: true })" />
    </div>
  </div>
</template>
