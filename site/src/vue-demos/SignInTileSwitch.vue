<script setup lang="ts">
import { ref } from "vue";
import { CopyField, FieldRow, SignInReauthWindow, SignInTile, type SignInTileCard } from "@glimstone/vue";
import { signInReauthTextEn } from "@glimstone/core";
import { DEMO_ADDRESS, demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "signIn", "passkeys"];

// The switch that turns the sign-in off, beside the password and the passkeys,
// with a row of the app's own under it. Turning it off asks for the password
// and leaves the password, the switch and that row.
const api = demoKit();
const said = ref("Nothing yet");
</script>

<template>
  <div class="signin-tile-demo">
    <SignInTile :api="api" :text="TILE_TEXT" lang="en" app="Bravo" :providers="IDENTITY_PROVIDERS" :cards="CARDS" :time="demoTime" :notify="(m: string) => (said = m)">
      <FieldRow label="Address">
        <CopyField :value="DEMO_ADDRESS" />
      </FieldRow>
    </SignInTile>
    <SignInReauthWindow :api="api" :text="signInReauthTextEn" />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
