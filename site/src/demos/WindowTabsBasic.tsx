import { useState } from "react";
import { Button, FieldRow, NumberField, TextField, Toggle, Window, WindowTabs } from "@glimstone/react";
import { SERVER_TAB_HINTS, SERVER_TABS, SERVER_TEXT, type ServerTab } from "../windowTabsData";

export default function WindowTabsBasic() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ServerTab>("general");
  const [failed, setFailed] = useState(true);
  return (
    <>
      <Button label="Edit server" labelKey="settings" onClick={() => setOpen(true)} />
      {open && (
        <Window
          title="Tower"
          hint={SERVER_TAB_HINTS[tab]}
          text={SERVER_TEXT}
          actions={[{ label: "Save", labelKey: "save", primary: true }]}
          onClose={() => setOpen(false)}
        >
          <WindowTabs items={SERVER_TABS} label="Server settings" value={tab} onChange={setTab}>
            {tab === "general" && (
              <>
                <FieldRow label="Name">
                  <TextField defaultValue="Tower" />
                </FieldRow>
                <FieldRow label="Address">
                  <TextField defaultValue="tower.local" mono />
                </FieldRow>
              </>
            )}
            {tab === "keep" && (
              <FieldRow label="Keep for" short>
                <NumberField defaultValue={30} min={1} unit="days" />
              </FieldRow>
            )}
            {tab === "alerts" && (
              <FieldRow label="When a backup fails">
                <Toggle checked={failed} onChange={setFailed} />
              </FieldRow>
            )}
          </WindowTabs>
        </Window>
      )}
    </>
  );
}
