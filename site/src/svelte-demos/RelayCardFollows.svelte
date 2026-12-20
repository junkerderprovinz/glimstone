<script lang="ts">
  import { RelayCard, type RelayForm } from "@glimstone/svelte";
  import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayRoutesFor, relayUsage } from "../relayData";

  // An instance whose group is served by another one, Cellar. Whichever ParleyPort
  // is picked, the calls go over Cellar, and the card says so.
  let form = $state<RelayForm>("project");
  let address = $state(RELAY_ADDRESS);
</script>

<div class="relay-card-demo">
  <RelayCard
    text={RELAY_TEXT}
    app={RELAY_APP}
    lang="en"
    {form}
    {address}
    connected
    routes={relayRoutesFor(form)}
    usage={relayUsage(form)}
    canServe
    follows="Cellar"
    onPick={(f) => (form = f)}
    onAddress={(a) => (address = a)}
    mark={RELAY_MARK}
  />
</div>
