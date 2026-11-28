import { createSignal } from "solid-js";
import { ListRow, Pill, type ListRowMenu } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";

export default function ListRowBasic() {
  const [opened, setOpened] = createSignal(0);
  const [last, setLast] = createSignal("nothing yet");
  // A Solid element is one DOM node, so every row needs its own glyph.
  const run = () => ({ label: "Run", labelKey: "run", glyph: <Glyph name="IconPlay" />, onClick: () => setLast("Run") });
  const menu: ListRowMenu = {
    label: "More",
    items: [
      { label: "Pause", glyph: <Glyph name="IconPause" />, onSelect: () => setLast("Pause") },
      { label: "Edit", glyph: <Glyph name="IconPencil" />, onSelect: () => setLast("Edit") },
      { label: "Show runs", glyph: <Glyph name="IconLog" />, onSelect: () => setLast("Show runs") },
      { label: "Delete", glyph: <Glyph name="IconTrash" />, onSelect: () => setLast("Delete") },
    ],
  };
  return (
    <div style={{ display: "grid", gap: "2px", width: "100%", "max-width": "560px" }}>
      <ListRow
        name="nightly-backup"
        tip="Runs at three in the morning."
        onClick={() => setOpened((n) => n + 1)}
        tile={<Glyph name="IconFolder" />}
        badges={<Pill class="glim-num">2.4 GB</Pill>}
        action={run()}
        menu={menu}
      />
      <ListRow name="archive-copy" tile={<Glyph name="IconCloud" />} status={{ tone: "fail", label: "Failed" }} action={run()} menu={menu} />
      <ListRow name="weekly-offsite" meta="Last run yesterday, 22:00 · next on Sunday" steady tile={<Glyph name="IconCloud" />} action={run()} menu={menu} />
      <ListRow
        name="/mnt/user/media/series/a-very-long-name-that-does-not-fit-beside-its-badges-and-its-buttons-in-one-row/season-01"
        mono
        tile={<Glyph name="IconFolder" />}
        badges={<Pill class="glim-num">12 GB</Pill>}
        menu={menu}
      />
      <output>
        Opened {opened()}. Last choice: {last()}.
      </output>
    </div>
  );
}
