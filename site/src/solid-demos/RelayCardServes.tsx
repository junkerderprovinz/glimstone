import { createSignal } from "solid-js";
import { RelayCard, type RelayForm } from "@glimstone/solid";
import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayUsage } from "../relayData";

// An instance that is to be the relay of its group. Until it has its address
// from outside, the group stays on ParleyPort and the card says so.
export default function RelayCardServes() {
  const [form, setForm] = createSignal<RelayForm>("instance");
  const [address, setAddress] = createSignal(RELAY_ADDRESS);
  const [serveAddress, setServeAddress] = createSignal("");
  return (
    <div class="relay-card-demo">
      <RelayCard
        text={RELAY_TEXT}
        app={RELAY_APP}
        lang="en"
        form={form()}
        address={address()}
        serveAddress={serveAddress()}
        connected
        routes={["relay"]}
        usage={relayUsage(form() === "own" ? "own" : "project")}
        canServe
        onPick={setForm}
        onAddress={setAddress}
        onServeAddress={setServeAddress}
        mark={RELAY_MARK}
      />
    </div>
  );
}
