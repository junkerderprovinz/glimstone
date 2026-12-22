<script lang="ts">
  import { FieldRow, FieldRowGroup, NumberField, UnitField } from "@glimstone/svelte";
  import { limitError, timeUnits, type TimeUnit } from "../unitData";

  // A job's limits in a group, where the plain number is as wide as the durations.
  let amount = $state(8);
  let unit = $state<TimeUnit>("hour");
  let pause = $state(30);
  let pauseUnit = $state<TimeUnit>("second");
</script>

<div class="rate-field-demo">
  <FieldRowGroup>
    <FieldRow label="Time limit">
      <UnitField bind:value={amount} bind:unit units={timeUnits(amount)} unitLabel="Unit" error={limitError(amount, unit)} />
    </FieldRow>
    <FieldRow label="Tries">
      <NumberField min={1} max={9} value={3} />
    </FieldRow>
    <FieldRow label="Pause between tries">
      <UnitField bind:value={pause} bind:unit={pauseUnit} units={timeUnits(pause)} unitLabel="Unit" />
    </FieldRow>
  </FieldRowGroup>
</div>
