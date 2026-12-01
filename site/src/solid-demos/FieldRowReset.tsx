import { createSignal, Show } from "solid-js";
import { Button, FieldRow } from "@glimstone/solid";

export default function FieldRowReset() {
  const [reordered, setReordered] = createSignal(true);
  return (
    <div style={{ width: "100%", "max-width": "560px" }}>
      <Show when={reordered()}>
        <FieldRow label="Tile order">
          <Button label="Reset" labelKey="reset" onClick={() => setReordered(false)} />
        </FieldRow>
      </Show>
    </div>
  );
}
