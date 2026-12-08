import { createSignal } from "solid-js";
import { ToneChoice } from "@glimstone/solid";

export default function ToneChoiceBasic() {
  const [tone, setTone] = createSignal<string | undefined>();
  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <ToneChoice label="Ground tone" value={tone()} onChange={setTone} />
      <p data-hook="said" style={{ margin: "0", color: "var(--stone-text-sub)" }}>
        {tone() ?? "accent"}
      </p>
    </div>
  );
}
