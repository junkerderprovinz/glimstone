<script lang="ts">
  import { RelayCard, type RelayForm } from "@glimstone/svelte";
  import { RELAY_ADDRESS, RELAY_APP, RELAY_CHECK_MS, RELAY_MARK, RELAY_TEXT, relayConnected, relayRoutesFor, relayUsage } from "../relayData";

  // An instance of a made-up app on ParleyPort. Its own relay does not answer,
  // so that way shows what fails, and Check again runs for a moment.
  let form = $state<RelayForm>("project");
  let address = $state(RELAY_ADDRESS);
  let proxy = $state("");
  let checking = $state(false);
  let said = $state("Nothing yet");
</script>

<div class="relay-card-demo">
  <RelayCard
    text={RELAY_TEXT}
    app={RELAY_APP}
    lang="en"
    {form}
    {address}
    {proxy}
    connected={relayConnected(form)}
    routes={relayRoutesFor(form)}
    {checking}
    usage={relayUsage(form)}
    canServe
    onPick={(f) => {
      form = f;
      said = `Way: ${f}`;
    }}
    onAddress={(a) => {
      address = a;
      said = `Address: ${a}`;
    }}
    onProxy={(p) => {
      proxy = p;
      said = `Proxy: ${p}`;
    }}
    onRefresh={() => {
      checking = true;
      said = "Checked again";
      setTimeout(() => (checking = false), RELAY_CHECK_MS);
    }}
    mark={RELAY_MARK}
  />
  <output data-hook="said">{said}</output>
</div>
