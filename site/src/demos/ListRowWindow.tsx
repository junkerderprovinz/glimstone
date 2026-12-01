import { useState } from "react";
import { Button, ListRow, Window, type ListRowMenu } from "@glimstone/react";
import { Glyph } from "../glyph";

const TEXT = { cancel: "Cancel", close: "Close" };
const still = () => {};

export default function ListRowWindow() {
  const [open, setOpen] = useState(false);
  const run = { label: "Run", labelKey: "run", glyph: <Glyph name="IconPlay" />, onClick: still };
  const menu: ListRowMenu = {
    label: "More",
    items: [
      { label: "Pause", glyph: <Glyph name="IconPause" />, onSelect: still },
      { label: "Edit", glyph: <Glyph name="IconPencil" />, onSelect: still },
      { label: "Delete", glyph: <Glyph name="IconTrash" />, onSelect: still },
    ],
  };
  return (
    <>
      <Button label="Show the jobs" labelKey={null} onClick={() => setOpen(true)} />
      {open && (
        <Window title="Jobs" size="wide" text={TEXT} onClose={() => setOpen(false)}>
          <div style={{ display: "grid", gap: 2 }}>
            <ListRow name="nightly-backup" tile={<Glyph name="IconFolder" />} action={run} menu={menu} />
            <ListRow name="weekly-offsite" tile={<Glyph name="IconCloud" />} action={run} menu={menu} />
          </div>
        </Window>
      )}
    </>
  );
}
