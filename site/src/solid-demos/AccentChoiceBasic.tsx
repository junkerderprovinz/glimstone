import { createSignal } from "solid-js";
import { AccentChoice } from "@glimstone/solid";

export default function AccentChoiceBasic() {
  const [accent, setAccent] = createSignal<string | undefined>();
  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <AccentChoice label="Accent" value={accent()} onChange={setAccent} />
      <p data-hook="said" style={{ margin: "0", color: "var(--stone-text-sub)" }}>
        {accent() ?? "default"}
      </p>
    </div>
  );
}
