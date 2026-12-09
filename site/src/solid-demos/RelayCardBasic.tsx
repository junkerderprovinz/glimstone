import { createSignal } from "solid-js";
import { RelayCard, type RelayForm } from "@glimstone/solid";
import { RELAY_APP, RELAY_HOST, RELAY_MARK, RELAY_RUN, RELAY_TEXT, relayConnected, relayUsage } from "../relayData";

// A paired instance of a made-up app on the project's relay. Every other route
// stands unreachable, so it shows what to check.
export default function RelayCardBasic() {
  const [form, setForm] = createSignal<RelayForm>("project");
  const [address, setAddress] = createSignal("");
  const [serving, setServing] = createSignal(false);
  const [said, setSaid] = createSignal("Nothing yet");
  return (
    <div class="relay-card-demo">
      <RelayCard
        text={RELAY_TEXT}
        app={RELAY_APP}
        lang="en"
        form={form()}
        projectHost={RELAY_HOST}
        address={address()}
        connected={relayConnected(form())}
        grouped
        paired
        usage={relayUsage(form())}
        canServe
        serving={serving()}
        serveClients={2}
        onPick={(f) => {
          setForm(f);
          setSaid(`Route: ${f}`);
        }}
        onAddress={(a) => {
          setAddress(a);
          setSaid(`Address: ${a}`);
        }}
        onServe={(on) => {
          setServing(on);
          setSaid(on ? "Serving" : "Not serving");
        }}
        onRefresh={() => setSaid("Checked again")}
        ownRelay={RELAY_RUN}
        mark={RELAY_MARK}
      />
      <output data-hook="said">{said()}</output>
    </div>
  );
}
