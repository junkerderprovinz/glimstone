import { createSignal } from "solid-js";
import { ListTable, Toggle, type ListColumn } from "@glimstone/solid";

const JOBS = [
  { name: "Documents", route: "documents to the cloud", schedule: "Every night", next: "Next at 00:00", last: "Today 23:30", box: "This box" },
  { name: "Photos", route: "photos to the archive disk", schedule: "Every hour", next: "Next at 00:00", last: "Today 23:00", box: "This box" },
  { name: "Music", route: "music to the archive disk", schedule: "Every Sunday", next: "Next on Sunday", last: "Sunday 02:00", box: "This box" },
  { name: "Notes", route: "notes, both ways", schedule: "Every night", next: "Next at 01:00", last: "Today 01:00", box: "Living room NAS" },
];
type Job = (typeof JOBS)[number];

const COLUMNS: ListColumn[] = [
  { key: "name", label: "Job", sub: "route" },
  { key: "schedule", label: "Schedule", sub: "next", tone: "muted" },
  { key: "last", label: "Last run" },
];

export default function ListTableJobs() {
  const [oneLine, setOneLine] = createSignal(false);
  return (
    <div style={{ display: "grid", gap: "12px", width: "100%", "max-width": "640px" }}>
      <Toggle label="One line" checked={oneLine()} onChange={setOneLine} />
      <ListTable<Job>
        label="Jobs"
        columns={COLUMNS}
        rows={JOBS}
        rowKey={(j) => j.name}
        section={(j) => j.box}
        oneLine={oneLine()}
        text={{ search: "Search jobs", hint: "Click a heading to sort, type to search", noMatch: "No job matches", filterOf: (c) => `Filter ${c}` }}
      />
    </div>
  );
}
