import { RunsBand } from "@glimstone/solid";
import { bandDays, bandLatest } from "../runsData";

export default function RunsBandBasic() {
  return (
    <div style={{ width: "100%", "max-width": "720px" }}>
      <RunsBand days={bandDays()} latest={bandLatest()} />
    </div>
  );
}
