import { createSignal, Match, Show, Switch } from "solid-js";
import { Button, FieldRow, NumberField, TextField, Toggle, Window, WindowTabs } from "@glimstone/solid";
import { SERVER_TAB_HINTS, SERVER_TABS, SERVER_TEXT, type ServerTab } from "../windowTabsData";

export default function WindowTabsBasic() {
  const [open, setOpen] = createSignal(false);
  const [tab, setTab] = createSignal<ServerTab>("general");
  const [failed, setFailed] = createSignal(true);
  return (
    <>
      <Button label="Edit server" labelKey="settings" onClick={() => setOpen(true)} />
      <Show when={open()}>
        <Window
          title="Tower"
          hint={SERVER_TAB_HINTS[tab()]}
          text={SERVER_TEXT}
          actions={[{ label: "Save", labelKey: "save", primary: true }]}
          onClose={() => setOpen(false)}
        >
          <WindowTabs items={SERVER_TABS} label="Server settings" value={tab()} onChange={setTab}>
            <Switch>
              <Match when={tab() === "general"}>
                <FieldRow label="Name">
                  <TextField value="Tower" />
                </FieldRow>
                <FieldRow label="Address">
                  <TextField value="tower.local" mono />
                </FieldRow>
              </Match>
              <Match when={tab() === "keep"}>
                <FieldRow label="Keep for" short>
                  <NumberField value={30} min={1} unit="days" />
                </FieldRow>
              </Match>
              <Match when={tab() === "alerts"}>
                <FieldRow label="When a backup fails">
                  <Toggle checked={failed()} onChange={setFailed} />
                </FieldRow>
              </Match>
            </Switch>
          </WindowTabs>
        </Window>
      </Show>
    </>
  );
}
