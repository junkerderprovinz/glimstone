import { InstanceCard, InstanceGroup } from "@glimstone/react";
import { Glyph } from "../glyph";
import { PAGE_GROUPS } from "../pagePartsData";

export default function InstanceGroupHeaded() {
  return (
    <div style={{ display: "grid", gap: 32, width: "100%" }}>
      {PAGE_GROUPS.map((g) => (
        <InstanceGroup key={g.title} title={g.title} hint={g.hint} headed sidebar>
          {g.cards.map((c) => (
            <InstanceCard key={c.name} logo={<Glyph name="IconBolt" />} name={c.name} eyebrow={c.eyebrow} />
          ))}
        </InstanceGroup>
      ))}
    </div>
  );
}
