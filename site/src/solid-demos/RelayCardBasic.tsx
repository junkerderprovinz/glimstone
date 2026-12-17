import { createSignal } from "solid-js";
import { RelayCard, type RelayForm } from "@glimstone/solid";
import { RELAY_ADDRESS, RELAY_APP, RELAY_CHECK_MS, RELAY_MARK, RELAY_TEXT, relayConnected, relayRoutesFor, relayUsage } from "../relayData";

// An instance of a made-up app on ParleyPort. Its own relay does not answer,
// so that way shows what fails, and Check again runs for a moment.
export default function RelayCardBasic() {
  const [form, setForm] = createSignal<RelayForm>("project");
  const [address, setAddress] = createSignal(RELAY_ADDRESS);
  const [proxy, setProxy] = createSignal("");
  const [checking, setChecking] = createSignal(false);
  const [said, setSaid] = createSignal("Nothing yet");
  return (
    <div class="relay-card-demo">
      <RelayCard
        text={RELAY_TEXT}
        app={RELAY_APP}
        lang="en"
        form={form()}
        address={address()}
        proxy={proxy()}
        connected={relayConnected(form())}
        routes={relayRoutesFor(form())}
        checking={checking()}
        usage={relayUsage(form())}
        canServe
        onPick={(f) => {
          setForm(f);
          setSaid(`Way: ${f}`);
        }}
        onAddress={(a) => {
          setAddress(a);
          setSaid(`Address: ${a}`);
        }}
        onProxy={(p) => {
          setProxy(p);
          setSaid(`Proxy: ${p}`);
        }}
        onRefresh={() => {
          setChecking(true);
          setSaid("Checked again");
          setTimeout(() => setChecking(false), RELAY_CHECK_MS);
        }}
        mark={RELAY_MARK}
      />
      <output data-hook="said">{said()}</output>
    </div>
  );
}
