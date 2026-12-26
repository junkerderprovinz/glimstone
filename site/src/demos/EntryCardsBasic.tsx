import { useState } from "react";
import { Button, Card, EntryCard, EntryCards, FieldRow, IconButton, TextField } from "@glimstone/react";
import { Glyph } from "../glyph";

const START = [
  { name: "Public tracker", url: "https://tracker.example.org" },
  { name: "Private tracker", url: "https://private.example.net" },
];

export default function EntryCardsBasic() {
  const [indexers, setIndexers] = useState(START);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 520, paddingTop: 12 }}>
      <Card title="Indexers" hueIndex={2}>
        <p style={{ margin: 0 }}>Each indexer below is searched for every new download.</p>
        <div>
          <Button label="Add indexer" labelKey={null} glyph={<Glyph name="IconAdd" />} onClick={() => setIndexers([...indexers, { name: `Indexer ${indexers.length + 1}`, url: "" }])} />
        </div>
      </Card>
      <EntryCards>
        {indexers.map((x, i) => (
          <EntryCard
            key={x.name}
            label={x.name}
            hueIndex={2}
            end={<IconButton tip="Remove indexer" glyph={<Glyph name="IconTrash" />} onClick={() => setIndexers(indexers.filter((_, j) => j !== i))} />}
          >
            <FieldRow label="Address">
              <TextField width="grow" mono defaultValue={x.url} />
            </FieldRow>
            <FieldRow label="API key">
              <TextField width="grow" mono type="password" defaultValue="" />
            </FieldRow>
          </EntryCard>
        ))}
      </EntryCards>
    </div>
  );
}
