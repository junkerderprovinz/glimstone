import { createSignal } from "solid-js";
import { ColorChoice, FieldRow } from "@glimstone/solid";

export default function ColorChoiceBasic() {
  const [line, setLine] = createSignal<string | undefined>();
  return (
    <div style={{ display: "grid", gap: "12px", width: "100%", "max-width": "480px" }}>
      <FieldRow label="Download line">
        <ColorChoice defaultValue="#1d99f3" value={line()} onChange={setLine} />
      </FieldRow>
      <p data-hook="said" style={{ margin: "0", color: "var(--stone-text-sub)" }}>
        {line() ?? "default"}
      </p>
    </div>
  );
}
