import { useState } from "react";
import { Badge, Button, InstanceCard, InstanceGroup, Selector } from "@glimstone/react";
import { Glyph } from "../glyph";
import { GROUP_HINT, PEERS } from "../pagePartsData";

const PLACES = [
  { id: "overview" as const, label: "Overview" },
  { id: "page" as const, label: "Instances page" },
];

export default function InstanceGroupPlaces() {
  const [place, setPlace] = useState<"overview" | "page">("overview");
  const [said, setSaid] = useState("Nothing yet");
  const [lit, setLit] = useState(false);
  return (
    <div style={{ display: "grid", gap: 24, width: "100%" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Selector label="Place" items={PLACES} value={place} onChange={setPlace} activation="manual" inline />
        <Button label="Point at Tower" labelKey={null} onClick={() => setLit(!lit)} />
      </div>
      <InstanceGroup title="Instances" hint={GROUP_HINT} place={place}>
        {PEERS.map((p, i) => (
          <InstanceCard
            key={p.id}
            data-instance={p.id}
            logo={<Glyph name="IconBolt" />}
            name={p.name}
            eyebrow={p.eyebrow}
            system={p.system}
            badges={
              <>
                {p.route && <Badge tone="neutral">{p.route}</Badge>}
                <Badge tone={p.state.tone}>{p.state.label}</Badge>
              </>
            }
            facts={p.facts}
            figures={p.figures}
            problem={p.problem}
            note={p.note}
            onOpen={p.opens ? () => setSaid(`Opened ${p.id}`) : undefined}
            opensWhole
            lit={lit && p.id === "tower"}
            hueIndex={i}
          />
        ))}
      </InstanceGroup>
      <output data-hook="said">{said}</output>
    </div>
  );
}
