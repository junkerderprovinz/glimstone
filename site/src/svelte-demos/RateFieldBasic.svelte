<script lang="ts">
  import { componentText } from "@glimstone/core";
  import { FieldRow, RateField } from "@glimstone/svelte";
  import { RATE_START, RATE_TIMETABLE, rcloneRate } from "../rateData";

  // A transfer limit that starts at 750 kB/s, and one that changes with the time
  // of day, the way rclone writes it, until it is set to one limit.
  const text = componentText("en").rateField;
  let limit = $state(RATE_START);
  let timetable = $state<string | undefined>(RATE_TIMETABLE);
  let night = $state(0);
</script>

<div class="rate-field-demo">
  <FieldRow label="Bandwidth limit">
    <RateField bind:value={limit} {text} />
  </FieldRow>
  <p class="rate-field-said">rclone: {rcloneRate(limit)}</p>
  <FieldRow label="Night limit">
    <RateField bind:value={night} {timetable} onPlain={() => (timetable = undefined)} {text} />
  </FieldRow>
</div>
