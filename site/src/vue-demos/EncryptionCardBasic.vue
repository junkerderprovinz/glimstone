<script setup lang="ts">
import { ref } from "vue";
import { EncryptionCard } from "@glimstone/vue";
import { demoCodes, KEY_APP, KEY_TEXT } from "../encryptionData";

// Everything is encrypted, and four recovery codes are left. Making new ones
// asks for a second press, since the old ones stop working.
const codes = ref(4);
const said = ref("Nothing yet");
const make = () =>
  demoCodes().then((made) => {
    codes.value = made.length;
    return made;
  });
</script>

<template>
  <div class="signin-tile-demo">
    <EncryptionCard
      :encryption="{ sealed: true, readable: false, codes }"
      password-set
      :on-new-codes="make"
      :on-download="(name: string) => (said = `Saved ${name}`)"
      :notify="(m: string) => (said = m)"
      :text="KEY_TEXT"
      :app="KEY_APP"
    />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
