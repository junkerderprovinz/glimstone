<script setup lang="ts">
import { ref } from "vue";
import { ConflictSides } from "@glimstone/vue";
import type { ConflictSide } from "@glimstone/core";
import { CONFLICT_LEFT, CONFLICT_RIGHT, CONFLICT_TEXT, conflictKept, resolveConflict } from "../conflictData";

// One conflict with the share's newer copy on the left. A choice spins its
// buttons while the app carries it out, then the line under it says what was kept.
const busy = ref(false);
const said = ref("");
function keep(side: ConflictSide | "both") {
  busy.value = true;
  void resolveConflict().then(() => {
    busy.value = false;
    said.value = conflictKept(side);
  });
}
</script>

<template>
  <div class="conflict-sides-demo">
    <ConflictSides :left="CONFLICT_LEFT" :right="CONFLICT_RIGHT" :busy="busy" :text="CONFLICT_TEXT" lang="en" @keep="keep" />
    <p class="conflict-sides-said" aria-live="polite">{{ said }}</p>
  </div>
</template>
