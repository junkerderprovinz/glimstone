import { useRef, useState } from "react";
import { Button, Toggle, useConfirm, Window } from "@glimstone/react";

const TEXT = { cancel: "Cancel", close: "Close" };
const work = () => new Promise<void>((done) => setTimeout(done, 900));

// `extra` is kept as it was when confirm() was called, so a switch inside it
// holds its own state and reports it out.
function AlsoSettings({ onChange }: { onChange: (on: boolean) => void }) {
  const [on, setOn] = useState(false);
  return (
    <Toggle
      label="Also overwrite its settings"
      checked={on}
      onChange={(next) => {
        setOn(next);
        onChange(next);
      }}
    />
  );
}

export default function WindowAskFoot() {
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("The location holds 3 backups.");
  const { confirm, confirmDialog } = useConfirm({ title: "Overwrite", cancel: "Cancel", confirm: "Overwrite" });
  const settings = useRef(false);
  const overwrite = () => {
    settings.current = false;
    void confirm("Overwrite the copy on the target?", {
      confirmAsk: { verb: "overwrite" },
      extra: <AlsoSettings onChange={(on) => (settings.current = on)} />,
      run: async () => {
        await work();
        setSaid(settings.current ? "The copy and its settings are overwritten." : "The copy is overwritten.");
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
      {open && (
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
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <span role="note">{said}</span>
            <Button label="Overwrite the copy" labelKey={null} onClick={overwrite} />
          </div>
        </Window>
      )}
      {confirmDialog}
    </>
  );
}
