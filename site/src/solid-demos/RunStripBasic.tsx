import { createSignal, For } from "solid-js";
import { ListRow, RunLegend, RunStrip, type ListRowMenu } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";
import { STRIP_JOBS } from "../runsData";

export default function RunStripBasic() {
  const [last, setLast] = createSignal("nothing yet");
  const menu = (name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Edit", glyph: <Glyph name="IconPencil" />, onSelect: () => setLast(`Edit ${name}`) },
      { label: "Delete", glyph: <Glyph name="IconTrash" />, onSelect: () => setLast(`Delete ${name}`) },
    ],
  });
  return (
    <div style={{ display: "grid", gap: "2px", width: "100%", "max-width": "720px" }}>
      <For each={STRIP_JOBS}>
        {(job) => (
          <ListRow
            name={job.name}
            meta={job.meta}
            tile={<Glyph name="IconFolder" />}
            status={job.failed ? { tone: "fail", label: "Failed" } : undefined}
            runs={<RunStrip runs={job.runs} />}
            action={{ label: "Run now", labelKey: null, glyph: <Glyph name="IconPlay" />, onClick: () => setLast(`Run ${job.name}`) }}
            menu={menu(job.name)}
          />
        )}
      </For>
      <RunLegend stopped />
      <output>Last choice: {last()}.</output>
    </div>
  );
}
