import { RunsBand } from "@glimstone/react";
import { bandDays, bandLatest } from "../runsData";

export default function RunsBandBasic() {
  return (
    <div style={{ width: "100%", maxWidth: 720 }}>
      <RunsBand days={bandDays()} latest={bandLatest()} />
    </div>
  );
}
