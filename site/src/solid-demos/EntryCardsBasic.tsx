import { createSignal, For } from "solid-js";
import { Button, Card, EntryCard, EntryCards, FieldRow, IconButton, TextField } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";

export default function EntryCardsBasic() {
  const [indexers, setIndexers] = createSignal([
    { name: "Public tracker", url: "https://tracker.example.org" },
    { name: "Private tracker", url: "https://private.example.net" },
  ]);
  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "16px", width: "100%", "max-width": "520px", "padding-top": "12px" }}>
      <Card title="Indexers" hueIndex={2}>
        <p style={{ margin: 0 }}>Each indexer below is searched for every new download.</p>
        <div>
          <Button label="Add indexer" labelKey={null} glyph={<Glyph name="IconAdd" />} onClick={() => setIndexers([...indexers(), { name: `Indexer ${indexers().length + 1}`, url: "" }])} />
        </div>
      </Card>
      <EntryCards>
        <For each={indexers()}>
          {(x, i) => (
            <EntryCard
              label={x.name}
              hueIndex={2}
              end={<IconButton tip="Remove indexer" glyph={<Glyph name="IconTrash" />} onClick={() => setIndexers(indexers().filter((_, j) => j !== i()))} />}
            >
              <FieldRow label="Address">
                <TextField width="grow" mono value={x.url} />
              </FieldRow>
              <FieldRow label="API key">
                <TextField width="grow" mono type="password" value="" />
              </FieldRow>
            </EntryCard>
          )}
        </For>
      </EntryCards>
    </div>
  );
}
