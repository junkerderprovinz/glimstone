import { useState } from "react";
import { Button, FieldRow, GlyphField, ListCard, ListRow, TextField, Window } from "@glimstone/react";
import { Glyph } from "../glyph";
import { FOLDERS, NO_SERVICE_HINT, WINDOW_TEXT } from "../pagePartsData";

// The folders come and go, and the services have none yet.
export default function ListCardBasic() {
  const [folders, setFolders] = useState(FOLDERS);
  const [filter, setFilter] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [said, setSaid] = useState("Nothing yet");
  const shown = folders.filter((f) => f.name.includes(filter));
  return (
    <div style={{ display: "grid", gap: 32, width: "100%", paddingTop: 12 }}>
      <ListCard
        title="Folders"
        hint="The folders every backup takes."
        empty={folders.length === 0}
        emptyTitle="No folders yet"
        glyph={<Glyph name="IconFolder" />}
        search={<GlyphField glyph={<Glyph name="IconSearch" />} label="Filter folders" value={filter} onChange={(e) => setFilter(e.target.value)} />}
        noMatch={shown.length === 0 ? "No folder matches" : undefined}
        onAdd={() => setName("")}
        addLabel="Add folder"
        hueIndex={0}
      >
        {shown.map((f) => (
          <ListRow
            key={f.name}
            name={f.name}
            tile={<Glyph name="IconFolder" />}
            value={f.size}
            remove={{ label: "Remove", labelKey: "remove", onClick: () => setFolders((all) => all.filter((x) => x !== f)) }}
          />
        ))}
      </ListCard>
      <ListCard
        title="Services"
        empty
        emptyTitle="No services yet"
        emptyHint={NO_SERVICE_HINT}
        glyph={<Glyph name="IconNotifications" />}
        actions={<Button label="Import" labelKey="import" onClick={() => setSaid("Import")} />}
        onAdd={() => setSaid("Add")}
        hueIndex={1}
      />
      <output data-hook="said">{said}</output>
      {name !== null && (
        <Window
          title="Add folder"
          text={WINDOW_TEXT}
          closeOnBackdrop={!name}
          actions={[{ label: "Add", labelKey: "add", primary: true, disabled: !name.trim(), onClick: () => setFolders((all) => [...all, { name: name.trim(), size: "0 B" }]) }]}
          onClose={() => setName(null)}
        >
          <FieldRow label="Name">
            <TextField width="medium" value={name} onChange={(e) => setName(e.target.value)} />
          </FieldRow>
        </Window>
      )}
    </div>
  );
}
