<script lang="ts">
  import { RelayCard, type RelayForm } from "@glimstone/svelte";
  import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayConnected } from "../relayData";

  // An app that takes no proxy and an instance the others cannot reach: two
  // ways, and the self-hosted one asks for its address alone.
  let form = $state<RelayForm>("own");
  let address = $state(RELAY_ADDRESS);
</script>

<div class="relay-card-demo">
  <RelayCard
    text={RELAY_TEXT}
    app={RELAY_APP}
    lang="en"
    {form}
    {address}
    connected={relayConnected(form)}
    onPick={(f) => (form = f)}
    onAddress={(a) => (address = a)}
    mark={RELAY_MARK}
  />
</div>
