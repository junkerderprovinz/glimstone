<script lang="ts">
  import { RunsBand } from "@glimstone/svelte";
  import { bandDays, bandLatest } from "../runsData";
</script>

<div style="width: 100%; max-width: 720px">
  <RunsBand days={bandDays()} latest={bandLatest()} />
</div>
