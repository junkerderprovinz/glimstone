import { createSignal, getOwner, runWithOwner, Show } from "solid-js";
import { Button, Toggle, useConfirm, Window } from "@glimstone/solid";

const TEXT = { cancel: "Cancel", close: "Close" };
const work = () => new Promise<void>((done) => setTimeout(done, 900));

export default function WindowAskFoot() {
  const [open, setOpen] = createSignal(false);
  const [said, setSaid] = createSignal("The location holds 3 backups.");
  const [settings, setSettings] = createSignal(false);
  const { confirm, confirmDialog } = useConfirm({ title: "Overwrite", cancel: "Cancel", confirm: "Overwrite" });
  // A press runs outside the component, so the switch is made under its owner.
  const owner = getOwner();
  const overwrite = () => {
    setSettings(false);
    void confirm("Overwrite the copy on the target?", {
      confirmAsk: { verb: "overwrite" },
      extra: runWithOwner(owner, () => <Toggle label="Also overwrite its settings" checked={settings()} onChange={setSettings} />),
      run: async () => {
        await work();
        setSaid(settings() ? "The copy and its settings are overwritten." : "The copy is overwritten.");
      },
    });
  };
  const empty = async () => {
    await work();
    setSaid("The location is empty.");
    return false as const;
  };
  return (
    <>
      <Button label="Edit location" labelKey={null} onClick={() => setOpen(true)} />
      <Show when={open()}>
        <Window
          title="Edit location"
          text={TEXT}
          actions={[
            { label: "Delete", labelKey: "delete", ask: { question: "Really delete the location?" }, onClick: work },
            { label: "Empty", labelKey: "remove", ask: { question: "Really delete all 3 backups?" }, onClick: empty },
            { label: "Save", labelKey: "save", primary: true },
          ]}
          onClose={() => setOpen(false)}
        >
          <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", gap: "16px" }}>
            <span role="note">{said()}</span>
            <Button label="Overwrite the copy" labelKey={null} onClick={overwrite} />
          </div>
        </Window>
      </Show>
      {confirmDialog}
    </>
  );
}
