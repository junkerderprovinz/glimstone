import { useState } from "react";
import { ListRow, RunLegend, RunStrip, type ListRowMenu } from "@glimstone/react";
import { Glyph } from "../glyph";
import { STRIP_JOBS } from "../runsData";

export default function RunStripBasic() {
  const [last, setLast] = useState("nothing yet");
  const menu = (name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Edit", glyph: <Glyph name="IconPencil" />, onSelect: () => setLast(`Edit ${name}`) },
      { label: "Delete", glyph: <Glyph name="IconTrash" />, onSelect: () => setLast(`Delete ${name}`) },
    ],
  });
  return (
    <div style={{ display: "grid", gap: 2, width: "100%", maxWidth: 720 }}>
      {STRIP_JOBS.map((job) => (
        <ListRow
          key={job.name}
          name={job.name}
          meta={job.meta}
          tile={<Glyph name="IconFolder" />}
          status={job.failed ? { tone: "fail", label: "Failed" } : undefined}
          runs={<RunStrip runs={job.runs} />}
          action={{ label: "Run now", labelKey: null, glyph: <Glyph name="IconPlay" />, onClick: () => setLast(`Run ${job.name}`) }}
          menu={menu(job.name)}
        />
      ))}
      <RunLegend stopped />
      <output>Last choice: {last}.</output>
    </div>
  );
}
