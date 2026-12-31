import { useRef, useState } from "react";
import { ActionColumn, Button, type ColumnEntry } from "@glimstone/react";
import { Glyph } from "../glyph";

export default function ActionColumnAdd() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("nothing yet");
  const add = useRef<HTMLButtonElement>(null);

  const pick = (what: string) => () => {
    setOpen(false);
    setLast(what);
  };
  const entries: ColumnEntry[] = [
    { id: "import", label: "Import a file", glyph: <Glyph name="IconUpload" />, onSelect: pick("Import a file") },
    { id: "device", label: "Another device", glyph: <Glyph name="IconPhone" />, reason: "No other device is paired yet.", onSelect: pick("Another device") },
    { id: "folder", label: "Folder", glyph: <Glyph name="IconFolder" />, attrs: { "data-tour": "folder" }, onSelect: pick("Folder") },
  ];

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <span data-last>Last choice: {last}.</span>
      <Button ref={add} label="Add" labelKey="add" glyph={<Glyph name="IconAdd" />} tone="accent" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(true)} />
      {open && <ActionColumn label="Add" entries={entries} anchor={add.current} text={{ cancel: "Cancel" }} onClose={() => setOpen(false)} />}
    </div>
  );
}
