import { useState } from "react";
import { Button, Selector, Window } from "@glimstone/react";
import { Glyph } from "../glyph";

const STATES = [
  { id: "running", label: "Running" },
  { id: "queued", label: "Waiting" },
  { id: "done", label: "Finished" },
];

const TEXT = { cancel: "Cancel", close: "Close" };

export default function SelectorWindow() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<string[]>([]);
  return (
    <>
      <Button label="Filter the jobs" labelKey={null} onClick={() => setOpen(true)} />
      {open && (
        <Window
          title="Filter the jobs"
          text={TEXT}
          actions={[{ label: "Apply", labelKey: null, glyph: <Glyph name="IconApply" />, primary: true }]}
          onClose={() => setOpen(false)}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Selector label="Show" select="many" items={STATES} value={shown} onChange={setShown} variant="chip" inline />
            <Button label="Clear" labelKey={null} tone="subtle" disabled={shown.length === 0} onClick={() => setShown([])} />
          </div>
        </Window>
      )}
    </>
  );
}
