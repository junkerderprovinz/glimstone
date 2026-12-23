import { useState } from "react";
import { Card, FieldRow, ListRow, SidebarCard } from "@glimstone/react";
import { Glyph } from "../glyph";
import { FOLDERS } from "../pagePartsData";

// Folders shows its count and a second row, Instances nothing but the switch.
export default function SidebarCardPages() {
  const [folders, setFolders] = useState(true);
  const [instances, setInstances] = useState(false);
  const [said, setSaid] = useState("Nothing yet");
  return (
    <div style={{ display: "grid", gap: 32, width: "100%", paddingTop: 12 }}>
      <section data-page="folders" style={{ display: "grid", gap: 32 }}>
        <SidebarCard checked={folders} onChange={setFolders} name="Folders" value={FOLDERS.length} onOpen={() => setSaid("Opened Folders")} rows={<FieldRow label="Drives" value={2} />} hueIndex={0}>
          <Card title="Folders" hueIndex={1}>
            {FOLDERS.map((f) => (
              <ListRow key={f.name} name={f.name} tile={<Glyph name="IconFolder" />} value={f.size} />
            ))}
          </Card>
        </SidebarCard>
      </section>
      <section data-page="instances" style={{ display: "grid", gap: 32 }}>
        <SidebarCard checked={instances} onChange={setInstances} name="Instances" hint="Adds the page between Folders and Log." onOpen={() => setSaid("Opened Instances")} hueIndex={0}>
          <Card title="Instances" hueIndex={1}>
            <ListRow name="Tower" tile={<Glyph name="IconServer" />} />
          </Card>
        </SidebarCard>
      </section>
      <output data-hook="said">{said}</output>
    </div>
  );
}
