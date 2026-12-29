<script setup lang="ts">
import { EncryptionCard, SignInTile, type SignInTileCard } from "@glimstone/vue";
import { demoCodes, KEY_APP, KEY_TEXT } from "../encryptionData";
import { demoKit, demoTime, IDENTITY_PROVIDERS, TILE_TEXT } from "../signInData";

const CARDS: SignInTileCard[] = ["password", "twoFactor"];

// One set of recovery codes: the encryption card keeps them, and each also signs in without the phone.
const api = demoKit("oneSet");
</script>

<template>
  <div class="signin-tile-demo">
    <SignInTile :api="api" :text="TILE_TEXT" lang="en" :app="KEY_APP" :providers="IDENTITY_PROVIDERS" :cards="CARDS" :time="demoTime" one-set-of-codes>
      <template #below-sign-in>
        <EncryptionCard :encryption="{ sealed: true, readable: false, codes: 3 }" password-set one-set-of-codes :on-new-codes="demoCodes" :text="KEY_TEXT" :app="KEY_APP" :hue-index="1" />
      </template>
    </SignInTile>
  </div>
</template>
