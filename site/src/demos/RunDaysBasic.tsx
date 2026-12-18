import { useState } from "react";
import { RunDays, Toggle } from "@glimstone/react";
import { dayRuns } from "../runsData";

export default function RunDaysBasic() {
  const [empty, setEmpty] = useState(false);
  const [opened, setOpened] = useState({ id: "", times: 0 });
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const runs = dayRuns(now).filter((run) => !empty || new Date(run.started) < midnight);
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 720 }}>
      <Toggle label="Nothing today" checked={empty} onChange={setEmpty} />
      <RunDays runs={runs} withToday onOpen={(run) => setOpened((was) => ({ id: run.id, times: was.id === run.id ? was.times + 1 : 1 }))} />
      <output>{opened.times ? `Opened ${opened.id}, ${opened.times} ${opened.times === 1 ? "time" : "times"}.` : "Opened nothing yet."}</output>
    </div>
  );
}
