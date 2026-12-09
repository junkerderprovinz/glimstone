<script lang="ts">
  import { RelayCard, type RelayForm } from "@glimstone/svelte";
  import { RELAY_APP, RELAY_HOST, RELAY_MARK, RELAY_RUN, RELAY_TEXT, relayConnected, relayUsage } from "../relayData";

  // A paired instance of a made-up app on the project's relay. Every other route
  // stands unreachable, so it shows what to check.
  let form = $state<RelayForm>("project");
  let address = $state("");
  let serving = $state(false);
  let said = $state("Nothing yet");
</script>

<div class="relay-card-demo">
  <RelayCard
    text={RELAY_TEXT}
    app={RELAY_APP}
    lang="en"
    {form}
    projectHost={RELAY_HOST}
    {address}
    connected={relayConnected(form)}
    grouped
    paired
    usage={relayUsage(form)}
    canServe
    {serving}
    serveClients={2}
    onPick={(f) => {
      form = f;
      said = `Route: ${f}`;
    }}
    onAddress={(a) => {
      address = a;
      said = `Address: ${a}`;
    }}
    onServe={(on) => {
      serving = on;
      said = on ? "Serving" : "Not serving";
    }}
    onRefresh={() => (said = "Checked again")}
    ownRelay={RELAY_RUN}
    mark={RELAY_MARK}
  />
  <output data-hook="said">{said}</output>
</div>
