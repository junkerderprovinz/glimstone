import { createSignal, For } from "solid-js";
import { Card, FieldRow, ListRow, SidebarCard, Toggle } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";
import { FOLDERS } from "../pagePartsData";

// Folders has a row of its own, Instances nothing but the switch.
export default function SidebarCardPages() {
  const [folders, setFolders] = createSignal(true);
  const [instances, setInstances] = createSignal(false);
  const [sizes, setSizes] = createSignal(true);
  const [said, setSaid] = createSignal("Nothing yet");
  return (
    <div style={{ display: "grid", gap: "32px", width: "100%", "padding-top": "12px" }}>
      <section data-page="folders" style={{ display: "grid", gap: "32px" }}>
        <SidebarCard checked={folders()} onChange={setFolders} name="Folders" onOpen={() => setSaid("Opened Folders")} rows={<FieldRow label="Show sizes"><Toggle checked={sizes()} onChange={setSizes} /></FieldRow>} hueIndex={0}>
          <Card title="Folders" hueIndex={1}>
            <For each={FOLDERS}>{(f) => <ListRow name={f.name} tile={<Glyph name="IconFolder" />} value={sizes() ? f.size : undefined} />}</For>
          </Card>
        </SidebarCard>
      </section>
      <section data-page="instances" style={{ display: "grid", gap: "32px" }}>
        <SidebarCard checked={instances()} onChange={setInstances} name="Instances" hint="Adds the page between Folders and Log." onOpen={() => setSaid("Opened Instances")} hueIndex={0}>
          <Card title="Instances" hueIndex={1}>
            <ListRow name="Tower" tile={<Glyph name="IconServer" />} />
          </Card>
        </SidebarCard>
      </section>
      <output data-hook="said">{said()}</output>
    </div>
  );
}
