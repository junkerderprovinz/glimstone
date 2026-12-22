<script lang="ts">
  import { FieldRow, UnitField } from "@glimstone/svelte";
  import { limitError, timeUnits, type TimeUnit } from "../unitData";

  // A time limit that starts at five minutes and turns more than seven days down,
  // and a pause the app has fixed.
  let amount = $state(5);
  let unit = $state<TimeUnit>("minute");
</script>

<div class="rate-field-demo">
  <FieldRow label="Time limit">
    <UnitField bind:value={amount} bind:unit units={timeUnits(amount)} unitLabel="Unit" error={limitError(amount, unit)} />
  </FieldRow>
  <p class="rate-field-said">{amount} {unit}</p>
  <FieldRow label="Pause between tries">
    <UnitField value={30} unit="second" units={timeUnits(30)} unitLabel="Unit" disabled />
  </FieldRow>
</div>
