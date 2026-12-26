import { createSignal } from "solid-js";
import { LineColorChoice } from "@glimstone/solid";

export default function LineColorChoiceBasic() {
  const [line, setLine] = createSignal<string | undefined>();
  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <LineColorChoice label="Download line" defaultValue="#20c997" value={line()} onChange={setLine} />
      <p data-hook="said" style={{ margin: "0", color: "var(--stone-text-sub)" }}>
        {line() ?? "default"}
      </p>
    </div>
  );
}
