<script lang="ts">
  import { RelayCard, type RelayForm } from "@glimstone/svelte";
  import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayUsage } from "../relayData";

  // An instance that is to be the relay of its group. Until it has its address
  // from outside, the group stays on ParleyPort and the card says so.
  let form = $state<RelayForm>("instance");
  let address = $state(RELAY_ADDRESS);
  let serveAddress = $state("");
</script>

<div class="relay-card-demo">
  <RelayCard
    text={RELAY_TEXT}
    app={RELAY_APP}
    lang="en"
    {form}
    {address}
    {serveAddress}
    connected
    routes={["relay"]}
    usage={relayUsage(form === "own" ? "own" : "project")}
    canServe
    onPick={(f) => (form = f)}
    onAddress={(a) => (address = a)}
    onServeAddress={(a) => (serveAddress = a)}
    mark={RELAY_MARK}
  />
</div>
