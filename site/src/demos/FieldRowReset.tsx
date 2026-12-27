import { useState } from "react";
import { Button, ConfirmButton, FieldRow, TextField } from "@glimstone/react";

export default function FieldRowReset() {
  const [reordered, setReordered] = useState(true);
  return (
    <div style={{ width: "100%", maxWidth: 560 }}>
      {reordered && (
        <FieldRow label="Tile order">
          <Button label="Reset" labelKey="reset" onClick={() => setReordered(false)} />
        </FieldRow>
      )}
      <FieldRow label="Share link">
        <TextField width="medium" mono readOnly defaultValue="https://bottich/s/3f9a" />
        <ConfirmButton label="Revoke" labelKey="remove" question="Really revoke it?" onConfirm={() => {}} />
      </FieldRow>
    </div>
  );
}
