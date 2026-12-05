import { useState } from "react";
import { HueChoice } from "@glimstone/react";

export default function HueChoiceBasic() {
  const [colour, setColour] = useState<string | undefined>();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <HueChoice label="Colour" value={colour} onChange={setColour} />
      <p data-hook="said" style={{ margin: 0, color: "var(--stone-text-sub)" }}>
        {colour ?? "none"}
      </p>
    </div>
  );
}
