import { useState } from "react";
import { Badge, Card, Toggle, Button } from "@glimstone/react";

export default function CardBasic() {
  const [nightly, setNightly] = useState(true);
  return (
    <div style={{ width: "100%", maxWidth: 420, paddingTop: 12 }}>
      <Card title="Schedule" hint="A run missed while the server was off starts once it is back." action={<Badge tone={nightly ? "ok" : "neutral"}>{nightly ? "On" : "Off"}</Badge>}>
        <div style={{ display: "grid", gap: 16 }}>
          <Toggle label="Run every night" checked={nightly} onChange={setNightly} />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button label="Save" labelKey="save" tone="accent" />
          </div>
        </div>
      </Card>
    </div>
  );
}
