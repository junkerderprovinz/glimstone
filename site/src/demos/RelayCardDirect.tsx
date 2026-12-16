import { useState } from "react";
import { RelayCard, type RelayForm } from "@glimstone/react";
import { RELAY_ADDRESS, RELAY_APP, RELAY_MARK, RELAY_TEXT, relayConnected } from "../relayData";

// An app that takes no proxy and an instance the others cannot reach: two
// ways, and the self-hosted one asks for its address alone.
export default function RelayCardDirect() {
  const [form, setForm] = useState<RelayForm>("own");
  const [address, setAddress] = useState(RELAY_ADDRESS);
  return (
    <div className="relay-card-demo">
      <RelayCard
        text={RELAY_TEXT}
        app={RELAY_APP}
        lang="en"
        form={form}
        address={address}
        connected={relayConnected(form)}
        onPick={setForm}
        onAddress={setAddress}
        mark={RELAY_MARK}
      />
    </div>
  );
}
