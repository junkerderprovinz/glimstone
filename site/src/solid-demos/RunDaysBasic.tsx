import { createSignal } from "solid-js";
import { RunDays, Toggle } from "@glimstone/solid";
import { dayRuns } from "../runsData";

export default function RunDaysBasic() {
  const [empty, setEmpty] = createSignal(false);
  const [opened, setOpened] = createSignal({ id: "", times: 0 });
  const runs = () => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return dayRuns(now).filter((run) => !empty() || new Date(run.started) < midnight);
  };
  const said = () => {
    const { id, times } = opened();
    return times ? `Opened ${id}, ${times} ${times === 1 ? "time" : "times"}.` : "Opened nothing yet.";
  };
  return (
    <div style={{ display: "grid", gap: "16px", width: "100%", "max-width": "720px" }}>
      <Toggle label="Nothing today" checked={empty()} onChange={setEmpty} />
      <RunDays runs={runs()} withToday onOpen={(run) => setOpened((was) => ({ id: run.id, times: was.id === run.id ? was.times + 1 : 1 }))} />
      <output>{said()}</output>
    </div>
  );
}
