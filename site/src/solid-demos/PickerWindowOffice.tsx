import { createSignal, Show } from "solid-js";
import { Button, PickerWindow } from "@glimstone/solid";
import { OFFICE_ITEMS, OFFICE_TEXT, officeLine } from "../officeData";

export default function PickerWindowOffice() {
  const [open, setOpen] = createSignal(false);
  const [picked, setPicked] = createSignal<string | null>(null);
  return (
    <div style={{ display: "flex", "align-items": "center", gap: "12px" }}>
      <Button label="Choose a suite" labelKey="add" onClick={() => setOpen(true)} />
      <output>{officeLine(picked())}</output>
      <Show when={open()}>
        <PickerWindow
          title="Choose an office suite"
          items={OFFICE_ITEMS}
          text={OFFICE_TEXT}
          search={false}
          onPick={(id) => {
            setOpen(false);
            setPicked(id);
          }}
          onClose={() => setOpen(false)}
        />
      </Show>
    </div>
  );
}
