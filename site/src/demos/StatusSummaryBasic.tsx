import { useState } from "react";
import { StatusSummary, Toggle, type StatusNeed } from "@glimstone/react";

export default function StatusSummaryBasic() {
  const [calm, setCalm] = useState(false);
  const [last, setLast] = useState("nothing yet");
  const needs: StatusNeed[] = [
    { count: 2, label: "conflicts wait for your decision", action: { label: "Resolve", labelKey: null, onClick: () => setLast("Resolve") } },
    { count: 1, tone: "fail", label: "failed run in Documents, 23:30", action: { label: "Show run", labelKey: null, onClick: () => setLast("Show run") } },
    { count: 0, label: "anomalies to look at", action: { label: "Review", labelKey: null, onClick: () => setLast("Review") } },
  ];
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 560 }}>
      <Toggle label="All good" checked={calm} onChange={setCalm} />
      {calm ? (
        <StatusSummary tone="ok" title="All is well" detail="Last run 23:30, next run 00:00. Nothing waits for you." />
      ) : (
        <StatusSummary tone="warn" title="Documents needs a look" detail="Two runs in a row could not copy every file. Next run at 00:00." action={{ label: "All jobs", labelKey: null, onClick: () => setLast("All jobs") }} needs={needs} />
      )}
      <output>Last choice: {last}.</output>
    </div>
  );
}
