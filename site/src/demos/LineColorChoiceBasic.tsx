import { useState } from "react";
import { LineColorChoice } from "@glimstone/react";

export default function LineColorChoiceBasic() {
  const [line, setLine] = useState<string | undefined>();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <LineColorChoice label="Download line" defaultValue="#20c997" value={line} onChange={setLine} />
      <p data-hook="said" style={{ margin: 0, color: "var(--stone-text-sub)" }}>
        {line ?? "default"}
      </p>
    </div>
  );
}
