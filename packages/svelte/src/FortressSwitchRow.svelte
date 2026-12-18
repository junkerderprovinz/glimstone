<script lang="ts" module>
  import type { FortressApp, FortressText } from "@glimstone/core";

  export interface FortressSwitchRowProps {
    text: FortressText;
    lang: string;
    /** The other apps of the fortress, counted in the line under the name. */
    apps: FortressApp[];
    /** Whether the other apps show. */
    on: boolean;
    onChange: (on: boolean) => void;
  }
</script>

<script lang="ts">
  import { othersLine } from "@glimstone/core";
  import FieldRow from "./FieldRow.svelte";
  import Toggle from "./Toggle.svelte";

  // The switch for the other apps as a row of the fortress card.
  let { text, lang, apps, on, onChange }: FortressSwitchRowProps = $props();
</script>

<FieldRow data-glim="FortressSwitchRow" label={text.showOthers} hint={text.about}>
  {#snippet drawn()}
    <span class="glim-fortress-switch-text">
      <span class="glim-fortress-switch-name">{text.showOthers}</span>
      <span class="glim-fortress-sub">{othersLine(text, lang, apps)}</span>
    </span>
  {/snippet}
  <Toggle label={text.showOthers} hideLabel bind:checked={() => on, onChange} data-fortress="others" />
</FieldRow>
