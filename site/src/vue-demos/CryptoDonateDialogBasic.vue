<script setup lang="ts">
import { ref } from "vue";
import { CryptoDonateDialog } from "@glimstone/vue";
import { CRYPTO_COINS, CRYPTO_FRAME, CRYPTO_TEXT } from "../cryptoData";

const coin = ref(CRYPTO_COINS[0]!);
const network = ref(coin.value.networks[0]!);
</script>

<template>
  <div :style="CRYPTO_FRAME">
    <CryptoDonateDialog
      :coins="CRYPTO_COINS"
      :coin="coin"
      :network="network"
      :text="CRYPTO_TEXT"
      @pick="(c, n) => { coin = c; network = n; }"
      @copy="() => {}"
      @close="() => {}"
    />
  </div>
</template>
