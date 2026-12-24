<script lang="ts">
  import { StatusSummary, Toggle, type StatusNeed } from "@glimstone/svelte";

  let calm = $state(false);
  let last = $state("nothing yet");
  const needs: StatusNeed[] = [
    { count: 2, label: "conflicts wait for your decision", action: { label: "Resolve", labelKey: null, onClick: () => (last = "Resolve") } },
    { count: 1, tone: "fail", label: "failed run in Documents, 23:30", action: { label: "Show run", labelKey: null, onClick: () => (last = "Show run") } },
    { count: 0, label: "anomalies to look at", action: { label: "Review", labelKey: null, onClick: () => (last = "Review") } },
  ];
</script>

<div style="display: grid; gap: 16px; width: 100%; max-width: 560px">
  <Toggle label="All good" bind:checked={calm} />
  {#if calm}
    <StatusSummary tone="ok" title="All is well" detail="Last run 23:30, next run 00:00. Nothing waits for you." />
  {:else}
    <StatusSummary tone="warn" title="Documents needs a look" detail="Two runs in a row could not copy every file. Next run at 00:00." action={{ label: "All jobs", labelKey: null, onClick: () => (last = "All jobs") }} {needs} />
  {/if}
  <output>Last choice: {last}.</output>
</div>
