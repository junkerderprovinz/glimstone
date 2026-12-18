<script lang="ts">
  import { RunDays, Toggle, type RunEntry } from "@glimstone/svelte";
  import { dayRuns } from "../runsData";

  let empty = $state(false);
  let opened = $state({ id: "", times: 0 });
  const runs = $derived.by(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return dayRuns(now).filter((run) => !empty || new Date(run.started) < midnight);
  });
  const open = (run: RunEntry) => (opened = { id: run.id, times: opened.id === run.id ? opened.times + 1 : 1 });
</script>

<div style="display: grid; gap: 16px; width: 100%; max-width: 720px">
  <Toggle label="Nothing today" bind:checked={empty} />
  <RunDays {runs} withToday onOpen={open} />
  <output>{opened.times ? `Opened ${opened.id}, ${opened.times} ${opened.times === 1 ? "time" : "times"}.` : "Opened nothing yet."}</output>
</div>
