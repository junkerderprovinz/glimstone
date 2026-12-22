<script setup lang="ts">
import { ref } from "vue";
import { SignInReauthWindow, SignInTile, type SignInTileCard } from "@glimstone/vue";
import { signInReauthTextEn } from "@glimstone/core";
import { demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "signIn", "passkeys"];

// The switch that turns the sign-in off, in a tile of the password, the switch
// and the passkeys. Turning it off asks for the password and leaves only itself.
const api = demoKit();
const said = ref("Nothing yet");
</script>

<template>
  <div class="signin-tile-demo">
    <SignInTile :api="api" :text="TILE_TEXT" lang="en" app="Bravo" :providers="IDENTITY_PROVIDERS" :cards="CARDS" :time="demoTime" :notify="(m: string) => (said = m)" />
    <SignInReauthWindow :api="api" :text="signInReauthTextEn" />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
