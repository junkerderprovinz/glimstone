import { createSignal } from "solid-js";
import { ListRow, Pill } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";

export default function ListRowStates() {
  const [last, setLast] = createSignal("nothing yet");
  return (
    <div style={{ display: "grid", gap: "2px", width: "100%", "max-width": "560px" }}>
      <ListRow
        name="photos-sync"
        tile={<Glyph name="IconCloud" />}
        status={{ tone: "active", label: "Running" }}
        action={{ label: "Run now", labelKey: "run", glyph: <Glyph name="IconPlay" />, disabled: true, tip: "It is running already.", onClick: () => setLast("Run now") }}
      />
      <ListRow
        name="camera-roll"
        tile={<Glyph name="IconFolder" />}
        badges={<Pill class="glim-num">18 GB</Pill>}
        status={{ tone: "idle", label: "Away", tip: "The drive is not connected." }}
        action={{ label: "Run now", labelKey: "run", glyph: <Glyph name="IconPlay" />, tip: "Copies the new photos now, outside the schedule.", onClick: () => setLast("Run now") }}
      />
      <output>Last choice: {last()}.</output>
    </div>
  );
}
