<script setup lang="ts">
import { ref } from "vue";
import { RelayCard, type RelayForm } from "@glimstone/vue";
import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayConnected } from "../relayData";

// An app that takes no proxy and an instance the others cannot reach: two
// ways, and the self-hosted one asks for its address alone.
const form = ref<RelayForm>("own");
const address = ref(RELAY_ADDRESS);
</script>

<template>
  <div class="relay-card-demo">
    <RelayCard
      :text="RELAY_TEXT"
      :app="RELAY_APP"
      lang="en"
      :form="form"
      v-model:address="address"
      :connected="relayConnected(form)"
      :on-pick="(f: RelayForm) => (form = f)"
      :mark="RELAY_MARK"
    />
  </div>
</template>
