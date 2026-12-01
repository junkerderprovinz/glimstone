import { useState } from "react";
import { Button, FieldRow } from "@glimstone/react";

export default function FieldRowReset() {
  const [reordered, setReordered] = useState(true);
  return (
    <div style={{ width: "100%", maxWidth: 560 }}>
      {reordered && (
        <FieldRow label="Tile order">
          <Button label="Reset" labelKey="reset" onClick={() => setReordered(false)} />
        </FieldRow>
      )}
    </div>
  );
}
