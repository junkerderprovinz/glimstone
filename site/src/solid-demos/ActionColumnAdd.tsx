import { createSignal, Show } from "solid-js";
import { ActionColumn, Button, type ColumnEntry } from "@glimstone/solid";
import { glyph } from "../solid/glyph";

export default function ActionColumnAdd() {
  const [open, setOpen] = createSignal(false);
  const [last, setLast] = createSignal("nothing yet");
  let add!: HTMLButtonElement;

  const pick = (what: string) => () => {
    setOpen(false);
    setLast(what);
  };
  const entries: ColumnEntry[] = [
    { id: "import", label: "Import a file", glyph: glyph("IconUpload"), onSelect: pick("Import a file") },
    { id: "device", label: "Another device", glyph: glyph("IconPhone"), reason: "No other device is paired yet.", onSelect: pick("Another device") },
    { id: "folder", label: "Folder", glyph: glyph("IconFolder"), attrs: { "data-tour": "folder" }, onSelect: pick("Folder") },
  ];

  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "12px", "align-items": "center", "justify-content": "space-between", width: "100%" }}>
      <span data-last>Last choice: {last()}.</span>
      <Button ref={add} label="Add" labelKey="add" glyph={glyph("IconAdd")} tone="accent" aria-haspopup="menu" aria-expanded={open()} onClick={() => setOpen(true)} />
      <Show when={open()}>
        <ActionColumn label="Add" entries={entries} anchor={add} text={{ cancel: "Cancel" }} onClose={() => setOpen(false)} />
      </Show>
    </div>
  );
}
