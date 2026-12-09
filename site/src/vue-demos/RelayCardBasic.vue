<script setup lang="ts">
import { ref } from "vue";
import { RelayCard, type RelayForm } from "@glimstone/vue";
import { RELAY_APP, RELAY_HOST, RELAY_MARK, RELAY_RUN, RELAY_TEXT, relayConnected, relayUsage } from "../relayData";

// A paired instance of a made-up app on the project's relay. Every other route
// stands unreachable, so it shows what to check.
const form = ref<RelayForm>("project");
const address = ref("");
const serving = ref(false);
const said = ref("Nothing yet");

function pick(f: RelayForm) {
  form.value = f;
  said.value = `Route: ${f}`;
}
function type(a: string) {
  address.value = a;
  said.value = `Address: ${a}`;
}
function serve(on: boolean) {
  serving.value = on;
  said.value = on ? "Serving" : "Not serving";
}
</script>

<template>
  <div class="relay-card-demo">
    <RelayCard
      :text="RELAY_TEXT"
      :app="RELAY_APP"
      lang="en"
      :form="form"
      :project-host="RELAY_HOST"
      :address="address"
      @update:address="type"
      :connected="relayConnected(form)"
      grouped
      paired
      :usage="relayUsage(form)"
      can-serve
      :serving="serving"
      :serve-clients="2"
      :on-pick="pick"
      :on-serve="serve"
      :on-refresh="() => (said = 'Checked again')"
      :own-relay="RELAY_RUN"
      :mark="RELAY_MARK"
    />
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
