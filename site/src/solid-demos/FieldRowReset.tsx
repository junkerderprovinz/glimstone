import { createSignal, Show } from "solid-js";
import { Button, ConfirmButton, FieldRow, TextField } from "@glimstone/solid";

export default function FieldRowReset() {
  const [reordered, setReordered] = createSignal(true);
  return (
    <div style={{ width: "100%", "max-width": "560px" }}>
      <Show when={reordered()}>
        <FieldRow label="Tile order">
          <Button label="Reset" labelKey="reset" onClick={() => setReordered(false)} />
        </FieldRow>
      </Show>
      <FieldRow label="Share link">
        <TextField width="medium" mono readOnly value="https://bottich/s/3f9a" />
        <ConfirmButton label="Revoke" labelKey="remove" question="Really revoke it?" onConfirm={() => {}} />
      </FieldRow>
    </div>
  );
}
