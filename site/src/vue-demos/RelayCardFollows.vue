<script setup lang="ts">
import { ref } from "vue";
import { RelayCard, type RelayForm } from "@glimstone/vue";
import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayRoutesFor, relayUsage } from "../relayData";

// An instance whose group is served by another one, Cellar. Whichever ParleyPort
// is picked, the calls go over Cellar, and the card says so.
const form = ref<RelayForm>("project");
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
      connected
      :routes="relayRoutesFor(form)"
      :usage="relayUsage(form)"
      can-serve
      follows="Cellar"
      :on-pick="(f: RelayForm) => (form = f)"
      :mark="RELAY_MARK"
    />
  </div>
</template>
