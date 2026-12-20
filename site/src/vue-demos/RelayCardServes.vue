<script setup lang="ts">
import { ref } from "vue";
import { RelayCard, type RelayForm } from "@glimstone/vue";
import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayUsage } from "../relayData";

// An instance that is to be the relay of its group. Until it has its address
// from outside, the group stays on ParleyPort and the card says so.
const form = ref<RelayForm>("instance");
const address = ref(RELAY_ADDRESS);
const serveAddress = ref("");
</script>

<template>
  <div class="relay-card-demo">
    <RelayCard
      :text="RELAY_TEXT"
      :app="RELAY_APP"
      lang="en"
      :form="form"
      v-model:address="address"
      v-model:serve-address="serveAddress"
      connected
      :routes="['relay']"
      :usage="relayUsage(form === 'own' ? 'own' : 'project')"
      can-serve
      :on-pick="(f: RelayForm) => (form = f)"
      :mark="RELAY_MARK"
    />
  </div>
</template>
