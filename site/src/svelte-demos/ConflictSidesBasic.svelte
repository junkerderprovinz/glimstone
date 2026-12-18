<script lang="ts">
  import { ConflictSides } from "@glimstone/svelte";
  import type { ConflictSide } from "@glimstone/core";
  import { CONFLICT_LEFT, CONFLICT_RIGHT, CONFLICT_TEXT, conflictKept, resolveConflict } from "../conflictData";

  // One conflict with the share's newer copy on the left. A choice spins its
  // buttons while the app carries it out, then the line under it says what was kept.
  let busy = $state(false);
  let said = $state("");
  function keep(side: ConflictSide | "both") {
    busy = true;
    void resolveConflict().then(() => {
      busy = false;
      said = conflictKept(side);
    });
  }
</script>

<div class="conflict-sides-demo">
  <ConflictSides left={CONFLICT_LEFT} right={CONFLICT_RIGHT} {busy} text={CONFLICT_TEXT} lang="en" onKeep={keep} />
  <p class="conflict-sides-said" aria-live="polite">{said}</p>
</div>
