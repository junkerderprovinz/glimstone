import { useState } from "react";
import { Button, EntryCard, EntryCards, FieldRow, SubCard, TextField, Toggle, Window } from "@glimstone/react";
import { DESTINATIONS, WINDOW_TEXT } from "../pagePartsData";

export default function SubCardWindow() {
  const [open, setOpen] = useState(false);
  const [nightly, setNightly] = useState(true);
  return (
    <>
      <Button label="Set up the backup" labelKey={null} onClick={() => setOpen(true)} />
      {open && (
        <Window title="Backup" text={WINDOW_TEXT} actions={[{ label: "Save", labelKey: "save", primary: true }]} onClose={() => setOpen(false)}>
          <SubCard title="Schedule" hint="A run missed while the server was off starts once it is back.">
            <FieldRow label="Every night">
              <Toggle label="Every night" hideLabel checked={nightly} onChange={setNightly} />
            </FieldRow>
          </SubCard>
          <SubCard title="Destinations">
            <EntryCards>
              {DESTINATIONS.map((d) => (
                <EntryCard key={d.name} label={d.name} end={<Button label="Test" labelKey="test" tone="subtle" />}>
                  <FieldRow label="Folder">
                    <TextField width="grow" mono defaultValue={d.path} />
                  </FieldRow>
                </EntryCard>
              ))}
            </EntryCards>
          </SubCard>
        </Window>
      )}
    </>
  );
}
