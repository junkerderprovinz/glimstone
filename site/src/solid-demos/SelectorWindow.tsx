import { createSignal, Show } from "solid-js";
import { Button, Selector, Window } from "@glimstone/solid";
import { glyph } from "../solid/glyph";

const STATES = [
  { id: "running", label: "Running" },
  { id: "queued", label: "Waiting" },
  { id: "done", label: "Finished" },
];

const TEXT = { cancel: "Cancel", close: "Close" };

export default function SelectorWindow() {
  const [open, setOpen] = createSignal(false);
  const [shown, setShown] = createSignal<string[]>([]);
  return (
    <>
      <Button label="Filter the jobs" labelKey={null} onClick={() => setOpen(true)} />
      <Show when={open()}>
        <Window
          title="Filter the jobs"
          text={TEXT}
          actions={[{ label: "Apply", labelKey: null, glyph: glyph("IconApply"), primary: true }]}
          onClose={() => setOpen(false)}
        >
          <div style={{ display: "flex", "align-items": "center", gap: "12px" }}>
            <Selector label="Show" select="many" items={STATES} value={shown()} onChange={setShown} variant="chip" inline />
            <Button label="Clear" labelKey={null} tone="subtle" disabled={shown().length === 0} onClick={() => setShown([])} />
          </div>
        </Window>
      </Show>
    </>
  );
}
