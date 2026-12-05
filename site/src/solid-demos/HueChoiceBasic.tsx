import { createSignal } from "solid-js";
import { HueChoice } from "@glimstone/solid";

export default function HueChoiceBasic() {
  const [colour, setColour] = createSignal<string | undefined>();
  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <HueChoice label="Colour" value={colour()} onChange={setColour} />
      <p data-hook="said" style={{ margin: "0", color: "var(--stone-text-sub)" }}>
        {colour() ?? "none"}
      </p>
    </div>
  );
}
