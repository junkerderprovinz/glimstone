import { createSignal, For, Show } from "solid-js";
import { Button, EntryCard, EntryCards, FieldRow, SubCard, TextField, Toggle, Window } from "@glimstone/solid";
import { DESTINATIONS, WINDOW_TEXT } from "../pagePartsData";

export default function SubCardWindow() {
  const [open, setOpen] = createSignal(false);
  const [nightly, setNightly] = createSignal(true);
  return (
    <>
      <Button label="Set up the backup" labelKey={null} onClick={() => setOpen(true)} />
      <Show when={open()}>
        <Window title="Backup" text={WINDOW_TEXT} actions={[{ label: "Save", labelKey: "save", primary: true }]} onClose={() => setOpen(false)}>
          <SubCard title="Schedule" hint="A run missed while the server was off starts once it is back.">
            <FieldRow label="Every night">
              <Toggle label="Every night" hideLabel checked={nightly()} onChange={setNightly} />
            </FieldRow>
          </SubCard>
          <SubCard title="Destinations">
            <EntryCards>
              <For each={DESTINATIONS}>
                {(d) => (
                  <EntryCard label={d.name} end={<Button label="Test" labelKey="test" tone="subtle" />}>
                    <FieldRow label="Folder">
                      <TextField width="grow" mono value={d.path} />
                    </FieldRow>
                  </EntryCard>
                )}
              </For>
            </EntryCards>
          </SubCard>
        </Window>
      </Show>
    </>
  );
}
