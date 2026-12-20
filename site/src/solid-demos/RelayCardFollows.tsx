import { createSignal } from "solid-js";
import { RelayCard, type RelayForm } from "@glimstone/solid";
import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayRoutesFor, relayUsage } from "../relayData";

// An instance whose group is served by another one, Cellar. Whichever ParleyPort
// is picked, the calls go over Cellar, and the card says so.
export default function RelayCardFollows() {
  const [form, setForm] = createSignal<RelayForm>("project");
  const [address, setAddress] = createSignal(RELAY_ADDRESS);
  return (
    <div class="relay-card-demo">
      <RelayCard
        text={RELAY_TEXT}
        app={RELAY_APP}
        lang="en"
        form={form()}
        address={address()}
        connected
        routes={relayRoutesFor(form())}
        usage={relayUsage(form())}
        canServe
        follows="Cellar"
        onPick={setForm}
        onAddress={setAddress}
        mark={RELAY_MARK}
      />
    </div>
  );
}
