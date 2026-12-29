import { createSignal } from "solid-js";
import { Badge, Button, Card, Toggle } from "@glimstone/solid";

export default function CardBasic() {
  const [nightly, setNightly] = createSignal(true);
  return (
    <div style={{ width: "100%", "max-width": "420px", "padding-top": "12px" }}>
      <Card title="Schedule" hint="A run missed while the server was off starts once it is back." action={<Badge tone={nightly() ? "ok" : "neutral"}>{nightly() ? "On" : "Off"}</Badge>}>
        <div style={{ display: "grid", gap: "16px" }}>
          <Toggle label="Run every night" checked={nightly()} onChange={setNightly} />
          <div style={{ display: "flex", "justify-content": "flex-end" }}>
            <Button label="Save" labelKey="save" tone="accent" />
          </div>
        </div>
      </Card>
    </div>
  );
}
