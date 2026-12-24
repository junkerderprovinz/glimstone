<script lang="ts" module>
  import type { TimePickerText, TimeSegmentValue } from "@glimstone/core";

  export interface TimeSheetProps {
    title: string;
    words: TimePickerText;
    values: TimeSegmentValue[];
    /** The segment whose wheel takes the focus. */
    focus: number;
    minuteStep: number;
    onApply: (values: TimeSegmentValue[]) => void;
    onClose: () => void;
  }
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import { attachTimeWheels, type TimeWheels } from "@glimstone/core";
  import { IconCheck } from "./glyphs.js";
  import Sheet from "./Sheet.svelte";

  // The sheet a press into a time field opens on a phone: a wheel for each
  // segment, and the time changes only on Apply.
  let { title, words, values, focus, minuteStep, onApply, onClose }: TimeSheetProps = $props();

  let wheels: TimeWheels;
  function work(root: HTMLElement) {
    wheels = untrack(() => attachTimeWheels(root, values, focus, minuteStep));
    return wheels.detach;
  }
</script>

{#snippet wheel(name: string)}
  <div class="glim-time-wheel-slot">
    <div role="listbox" tabindex="0" aria-label={name} class="glim-time-wheel"></div>
  </div>
{/snippet}

{#snippet pair()}
  <div class="glim-time-wheels-pair">
    {@render wheel(words.hour)}
    <span class="glim-time-colon" aria-hidden="true">:</span>
    {@render wheel(words.minute)}
  </div>
{/snippet}

<Sheet
  open
  {title}
  text={{ cancel: words.cancel, close: words.cancel }}
  actions={[{ label: words.apply, labelKey: "apply", glyph: IconCheck, primary: true, onClick: () => onApply(wheels.values()) }]}
  {onClose}
>
  <div {@attach work} class="glim-time-wheels">
    {#if values.length > 2}
      {#each [words.start, words.end] as name (name)}
        <div role="group" aria-label={name} class="glim-time-wheels-half">
          <span class="glim-time-wheels-name" aria-hidden="true">{name}</span>
          {@render pair()}
        </div>
      {/each}
    {:else}
      {@render pair()}
    {/if}
  </div>
</Sheet>
