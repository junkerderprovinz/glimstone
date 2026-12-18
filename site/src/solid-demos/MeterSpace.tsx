import { Meter } from "@glimstone/solid";

export default function MeterSpace() {
  return (
    <div style={{ display: "grid", gap: "20px", width: "100%", "max-width": "416px" }}>
      <Meter space={{ used: 1.6e12, total: 4e12 }} label="media" />
      <Meter space={{ free: 160e9, total: 1e12 }} label="photos" />
      <Meter space={{ used: 950e9, total: 1e12 }} label="backups" />
    </div>
  );
}
