import { createSignal, Show } from "solid-js";
import { StatusSummary, Toggle, type StatusNeed, type StatusTile } from "@glimstone/solid";

export default function StatusSummaryTiles() {
  const [calm, setCalm] = createSignal(false);
  const [pressed, setPressed] = createSignal({ label: "", times: 0 });
  const press = (label: string) => () => setPressed((was) => ({ label, times: was.label === label ? was.times + 1 : 1 }));
  const needs: StatusNeed[] = [
    { count: 1, tone: "fail", label: "Failed", action: { label: "Show", labelKey: null, onClick: press("Show") } },
    { count: 3, label: "Conflicts", action: { label: "Resolve", labelKey: null, onClick: press("Resolve") } },
    { count: 2, tone: "info", label: "Anomalies", action: { label: "Review", labelKey: null, onClick: press("Review") } },
  ];
  const quiet: StatusTile[] = [
    { figure: 9, label: "Jobs in order", tone: "ok", action: { label: "Show", labelKey: null, onClick: press("Show") } },
    { figure: "22:02", label: "Last run", note: "yesterday, no errors" },
  ];
  const said = () => {
    const { label, times } = pressed();
    return times ? `${label} pressed ${times} ${times === 1 ? "time" : "times"}.` : "Nothing pressed yet.";
  };
  return (
    <div style={{ display: "grid", gap: "16px", width: "100%", "max-width": "960px" }}>
      <Toggle label="All good" checked={calm()} onChange={setCalm} />
      <Show
        when={calm()}
        fallback={<StatusSummary tiles tone="fail" title="Old NAS needs a look" detail="Its last run could not reach the NAS. Next run today at 23:00." needs={needs} calm={quiet} />}
      >
        <StatusSummary tiles tone="ok" title="All is well" detail="Last run yesterday at 22:02, next run today at 23:00." calm={quiet} />
      </Show>
      <output>{said()}</output>
    </div>
  );
}
