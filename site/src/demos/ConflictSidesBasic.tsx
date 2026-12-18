import { useState } from "react";
import { ConflictSides } from "@glimstone/react";
import { CONFLICT_LEFT, CONFLICT_RIGHT, CONFLICT_TEXT, conflictKept, resolveConflict } from "../conflictData";

// One conflict with the share's newer copy on the left. A choice spins its
// buttons while the app carries it out, then the line under it says what was kept.
export default function ConflictSidesBasic() {
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  return (
    <div className="conflict-sides-demo">
      <ConflictSides
        left={CONFLICT_LEFT}
        right={CONFLICT_RIGHT}
        busy={busy}
        text={CONFLICT_TEXT}
        lang="en"
        onKeep={(keep) => {
          setBusy(true);
          void resolveConflict().then(() => {
            setBusy(false);
            setSaid(conflictKept(keep));
          });
        }}
      />
      <p className="conflict-sides-said" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
