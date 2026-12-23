<script setup lang="ts">
import { ref } from "vue";
import { EMPTY_ART } from "@glimstone/core";
import { EncryptionCard, FieldRow, Toggle } from "@glimstone/vue";
import { demoCodes, KEY_APP, KEY_STATES, KEY_TEXT } from "../encryptionData";

// A picture of the app's own on top, and a row of its own on the same subject.
// Without a password the codes are gone and that row stays.
const backups = ref(true);
</script>

<template>
  <div class="signin-tile-demo">
    <EncryptionCard
      v-for="encryption in KEY_STATES"
      :key="String(encryption.sealed)"
      :encryption="encryption"
      :password-set="encryption.sealed"
      :on-new-codes="demoCodes"
      :text="KEY_TEXT"
      :app="KEY_APP"
    >
      <template #picture>
        <span class="encryption-demo-picture" aria-hidden="true" v-html="EMPTY_ART['signin-password-waiting']" />
      </template>
      <FieldRow label="Encrypt the backups">
        <Toggle v-model="backups" />
      </FieldRow>
    </EncryptionCard>
  </div>
</template>
