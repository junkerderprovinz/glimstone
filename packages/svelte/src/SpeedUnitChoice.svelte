<script lang="ts" module>
  import type { SpeedUnit, SpeedUnitText } from "@glimstone/core";

  export type { SpeedUnitText } from "@glimstone/core";

  export interface SpeedUnitChoiceProps {
    /** The choice in force, bound with `bind:value`. */
    value: SpeedUnit;
    onChange?: (speed: SpeedUnit) => void;
    /** `componentText(lang).speedUnit`, or the app's own words. */
    text: SpeedUnitText;
  }
</script>

<script lang="ts">
  import { speedUnitItems } from "@glimstone/core";
  import FieldRow from "./FieldRow.svelte";
  import Selector from "./Selector.svelte";

  // The row of an app's Look page, under the language, that picks what speeds
  // are shown in ("The speed unit" in the design language). The app keeps the
  // choice and hands it to formatRate and to every RateField.
  let { value = $bindable(), onChange, text }: SpeedUnitChoiceProps = $props();
</script>

<FieldRow data-glim="SpeedUnitChoice" label={text.label} hint={text.info}>
  <Selector inline activation="manual" bind:value {onChange} items={speedUnitItems(text)} />
</FieldRow>
