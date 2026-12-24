import { createSignal, For, Show } from "solid-js";
import { Badge, Button, InstanceCard, InstanceGroup, Selector } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";
import { GROUP_HINT, PEERS } from "../pagePartsData";

const PLACES = [
  { id: "phone" as const, label: "Phone" },
  { id: "wide" as const, label: "Wide window" },
];

export default function InstanceGroupPlaces() {
  const [place, setPlace] = createSignal<"phone" | "wide">("phone");
  const [said, setSaid] = createSignal("Nothing yet");
  const [lit, setLit] = createSignal(false);
  return (
    <div style={{ display: "grid", gap: "24px", width: "100%" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "12px" }}>
        <Selector label="Window" items={PLACES} value={place()} onChange={setPlace} activation="manual" inline />
        <Button label="Point at Tower" labelKey={null} onClick={() => setLit(!lit())} />
      </div>
      <InstanceGroup title="Instances" hint={GROUP_HINT} sidebar={place() === "wide"}>
        <For each={PEERS}>
          {(p, i) => (
            <InstanceCard
              data-instance={p.id}
              logo={<Glyph name="IconBolt" />}
              name={p.name}
              eyebrow={p.eyebrow}
              system={p.system}
              badges={
                <>
                  <Show when={p.route}>
                    <Badge tone="neutral">{p.route}</Badge>
                  </Show>
                  <Badge tone={p.state.tone}>{p.state.label}</Badge>
                </>
              }
              facts={p.facts}
              figures={p.figures}
              problem={p.problem}
              note={p.note}
              onOpen={p.opens ? () => setSaid(`Opened ${p.id}`) : undefined}
              opensWhole
              lit={lit() && p.id === "tower"}
              hueIndex={i()}
            />
          )}
        </For>
      </InstanceGroup>
      <output data-hook="said">{said()}</output>
    </div>
  );
}
