<script lang="ts">
  import { componentText, formatFileSize, formatRate } from "@glimstone/core";
  import { FieldRow, RateField, SpeedUnitChoice, type SpeedUnit } from "@glimstone/svelte";
  import { SPEED_FILE, SPEED_LIMIT, SPEED_NOW } from "../speedData";

  // The choice over a running download: its speed and its limit follow, and the
  // size of the file stays in bytes.
  const text = componentText("en");
  let speed = $state<SpeedUnit>("bytes");
  let limit = $state(SPEED_LIMIT);
</script>

<div class="rate-field-demo">
  <SpeedUnitChoice bind:value={speed} text={text.speedUnit} />
  <FieldRow label="Bandwidth limit">
    <RateField bind:value={limit} {speed} text={text.rateField} />
  </FieldRow>
  <FieldRow label="Download" value={formatRate(SPEED_NOW, "en", speed)} />
  <FieldRow label="File" value={formatFileSize(SPEED_FILE, "en")} />
</div>
