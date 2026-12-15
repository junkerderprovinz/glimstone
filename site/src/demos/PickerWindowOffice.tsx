import { useState } from "react";
import { Button, PickerWindow } from "@glimstone/react";
import { OFFICE_ITEMS, OFFICE_TEXT, officeLine } from "../officeData";

export default function PickerWindowOffice() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Button label="Choose a suite" labelKey="add" onClick={() => setOpen(true)} />
      <output>{officeLine(picked)}</output>
      {open && (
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
      )}
    </div>
  );
}
