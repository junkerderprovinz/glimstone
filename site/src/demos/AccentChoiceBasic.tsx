import { useState } from "react";
import { AccentChoice } from "@glimstone/react";

export default function AccentChoiceBasic() {
  const [accent, setAccent] = useState<string | undefined>();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <AccentChoice label="Accent" value={accent} onChange={setAccent} />
      <p data-hook="said" style={{ margin: 0, color: "var(--stone-text-sub)" }}>
        {accent ?? "default"}
      </p>
    </div>
  );
}
