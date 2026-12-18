import { useState } from "react";
import { Button, ConfirmButton } from "@glimstone/react";

const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, width: 460 } as const;

export default function ConfirmButtonFit() {
  const [gone, setGone] = useState(false);
  return gone ? (
    <div style={row}>
      <span role="note">The snapshot is deleted.</span>
      <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => setGone(false)} />
    </div>
  ) : (
    <div style={row}>
      <span>Snapshot of 1 December</span>
      <ConfirmButton label="Delete" labelKey="delete" fit onConfirm={() => setGone(true)} />
    </div>
  );
}
