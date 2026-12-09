import { useState } from "react";
import { ColorChoice, FieldRow } from "@glimstone/react";

export default function ColorChoiceBasic() {
  const [line, setLine] = useState<string | undefined>();
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 480 }}>
      <FieldRow label="Download line">
        <ColorChoice defaultValue="#1d99f3" value={line} onChange={setLine} />
      </FieldRow>
      <p data-hook="said" style={{ margin: 0, color: "var(--stone-text-sub)" }}>
        {line ?? "default"}
      </p>
    </div>
  );
}
