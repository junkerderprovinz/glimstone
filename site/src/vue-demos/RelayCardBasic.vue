<script setup lang="ts">
import { ref } from "vue";
import { RelayCard, type RelayForm } from "@glimstone/vue";
import { RELAY_ADDRESS, RELAY_APP, RELAY_CHECK_MS, RELAY_MARK, RELAY_TEXT, relayConnected, relayRoutesFor, relayUsage } from "../relayData";

// An instance of a made-up app on ParleyPort. Its own relay does not answer,
// so that way shows what fails, and Check again runs for a moment.
const form = ref<RelayForm>("project");
const address = ref(RELAY_ADDRESS);
const proxy = ref("");
const checking = ref(false);
const said = ref("Nothing yet");

function pick(f: RelayForm) {
  form.value = f;
  said.value = `Way: ${f}`;
}
function type(a: string) {
  address.value = a;
  said.value = `Address: ${a}`;
}
function route(p: string) {
  proxy.value = p;
  said.value = `Proxy: ${p}`;
}
function refresh() {
  checking.value = true;
  said.value = "Checked again";
  setTimeout(() => (checking.value = false), RELAY_CHECK_MS);
}
</script>

<template>
  <div class="relay-card-demo">
    <RelayCard
      :text="RELAY_TEXT"
      :app="RELAY_APP"
      lang="en"
      :form="form"
      :address="address"
      @update:address="type"
      :proxy="proxy"
      @update:proxy="route"
      :connected="relayConnected(form)"
      :routes="relayRoutesFor(form)"
      :checking="checking"
      :usage="relayUsage(form)"
      can-serve
      :on-pick="pick"
      :on-refresh="refresh"
      :mark="RELAY_MARK"
    />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
