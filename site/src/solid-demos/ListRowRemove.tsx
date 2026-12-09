import { createSignal } from "solid-js";
import { ListRow, Pill, type ListRowMenu } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";

export default function ListRowRemove() {
  const [opened, setOpened] = createSignal(0);
  const [last, setLast] = createSignal("nothing yet");
  const menu = (name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Copy link", glyph: <Glyph name="IconCopy" />, onSelect: () => setLast(`Copy link ${name}`) },
      { label: "Open folder", glyph: <Glyph name="IconFolderOpen" />, onSelect: () => setLast(`Open folder ${name}`) },
    ],
  });
  const row = (name: string, size: string) => (
    <ListRow
      name={name}
      onClick={() => setOpened((n) => n + 1)}
      tile={<Glyph name="IconDownload" />}
      badges={<Pill class="glim-num">{size}</Pill>}
      action={{ label: "Pause", labelKey: "pause", glyph: <Glyph name="IconPause" />, onClick: () => setLast(`Pause ${name}`) }}
      remove={{ label: "Delete", labelKey: "delete", onClick: () => setLast(`Delete ${name}`) }}
      menu={menu(name)}
    />
  );
  return (
    <div style={{ display: "grid", gap: "2px", width: "100%", "max-width": "560px" }}>
      {row("ubuntu-24.04.iso", "5.8 GB")}
      {row("holiday-photos.zip", "1.2 GB")}
      <output>
        Opened {opened()}. Last choice: {last()}.
      </output>
    </div>
  );
}
