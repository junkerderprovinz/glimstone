import { useState } from "react";
import { NumberField } from "@glimstone/react";

const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, width: "100%", maxWidth: 360 };

export default function NumberFieldBasic() {
  const [keep, setKeep] = useState<number | "">(7);
  const [overdue, setOverdue] = useState<number | "">(3);
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 360 }}>
      <label style={row}>
        <span>Snapshots to keep</span>
        <NumberField
          min={1}
          max={30}
          value={keep}
          onChange={(e) => setKeep(e.target.value === "" ? "" : e.target.valueAsNumber)}
        />
      </label>
      <label style={row}>
        <span>Overdue after</span>
        <NumberField
          min={1}
          max={365}
          unit="days"
          value={overdue}
          onChange={(e) => setOverdue(e.target.value === "" ? "" : e.target.valueAsNumber)}
        />
      </label>
      <p style={{ margin: 0, color: "var(--stone-text-sub)", fontSize: 13 }}>Keeps {keep} snapshots.</p>
    </div>
  );
}
