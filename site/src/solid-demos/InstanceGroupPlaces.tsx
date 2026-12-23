import { createSignal, For, Show } from "solid-js";
import { Badge, Button, InstanceCard, InstanceGroup, Selector } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";
import { GROUP_HINT, PEERS } from "../pagePartsData";

const PLACES = [
  { id: "overview" as const, label: "Overview" },
  { id: "page" as const, label: "Instances page" },
];

export default function InstanceGroupPlaces() {
  const [place, setPlace] = createSignal<"overview" | "page">("overview");
  const [said, setSaid] = createSignal("Nothing yet");
  const [lit, setLit] = createSignal(false);
  return (
    <div style={{ display: "grid", gap: "24px", width: "100%" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "12px" }}>
        <Selector label="Place" items={PLACES} value={place()} onChange={setPlace} activation="manual" inline />
        <Button label="Point at Tower" labelKey={null} onClick={() => setLit(!lit())} />
      </div>
      <InstanceGroup title="Instances" hint={GROUP_HINT} place={place()}>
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
