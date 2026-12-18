import { createSignal, Show } from "solid-js";
import { Button, ConfirmButton } from "@glimstone/solid";

const row = { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "16px", width: "460px" } as const;

export default function ConfirmButtonFit() {
  const [gone, setGone] = createSignal(false);
  return (
    <Show
      when={gone()}
      fallback={
        <div style={row}>
          <span>Snapshot of 1 December</span>
          <ConfirmButton label="Delete" labelKey="delete" fit onConfirm={() => setGone(true)} />
        </div>
      }
    >
      <div style={row}>
        <span role="note">The snapshot is deleted.</span>
        <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => setGone(false)} />
      </div>
    </Show>
  );
}
