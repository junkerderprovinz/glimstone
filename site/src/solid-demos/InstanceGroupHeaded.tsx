import { For } from "solid-js";
import { InstanceCard, InstanceGroup } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";
import { PAGE_GROUPS } from "../pagePartsData";

export default function InstanceGroupHeaded() {
  return (
    <div style={{ display: "grid", gap: "32px", width: "100%" }}>
      <For each={PAGE_GROUPS}>
        {(g) => (
          <InstanceGroup title={g.title} hint={g.hint} headed sidebar>
            <For each={g.cards}>{(c) => <InstanceCard logo={<Glyph name="IconBolt" />} name={c.name} eyebrow={c.eyebrow} />}</For>
          </InstanceGroup>
        )}
      </For>
    </div>
  );
}
