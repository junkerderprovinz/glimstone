<script setup lang="ts">
import { EncryptionCard } from "@glimstone/vue";
import { demoCodes, demoCodesSignedOff, KEY_APP, KEY_TEXT } from "../encryptionData";

const signedOff = demoCodesSignedOff();

// The other states: no password, a password nobody has signed in with since,
// a key that lies open on this machine, and an app with its sign-in turned off.
</script>

<template>
  <div class="signin-tile-demo">
    <EncryptionCard :encryption="{ sealed: false, readable: false, codes: 0 }" :on-new-codes="demoCodes" :text="KEY_TEXT" :app="KEY_APP" />
    <EncryptionCard :encryption="{ sealed: false, readable: false, codes: 0 }" password-set :on-new-codes="demoCodes" :text="KEY_TEXT" :app="KEY_APP" />
    <EncryptionCard :encryption="{ sealed: true, readable: true, codes: 0 }" password-set :on-new-codes="demoCodes" :text="KEY_TEXT" :app="KEY_APP" />
    <EncryptionCard :encryption="{ sealed: true, readable: false, codes: 5 }" password-set signed-off :on-new-codes="signedOff" :text="KEY_TEXT" :app="KEY_APP" />
  </div>
</template>
