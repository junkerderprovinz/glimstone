import { useState } from "react";
import { ToneChoice } from "@glimstone/react";

export default function ToneChoiceBasic() {
  const [tone, setTone] = useState<string | undefined>();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ToneChoice label="Ground tone" value={tone} onChange={setTone} />
      <p data-hook="said" style={{ margin: 0, color: "var(--stone-text-sub)" }}>
        {tone ?? "accent"}
      </p>
    </div>
  );
}
