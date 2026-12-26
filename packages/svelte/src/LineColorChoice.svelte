<script lang="ts" module>
  import type { LineColorChoiceText } from "@glimstone/core";

  export interface LineColorChoiceProps {
    /** The colour as `#rrggbb`, or none while the default stands. */
    value?: string;
    /** The app's own colour for the line, as `#rrggbb`. */
    defaultValue: string;
    /** Called with the colour taken, or nothing when it is the default again. */
    onChange: (next: string | undefined) => void;
    /** Names the radio group, such as "Download line". */
    label: string;
    text?: LineColorChoiceText;
    class?: string;
  }
</script>

<script lang="ts">
  import { LINE_COLOR_CHOICE_TEXT, colorChoiceTaken, hueChoiceStep, lineColorChecked, lineColorChoices, lineColorName, lineColorOwn } from "@glimstone/core";
  import ColorPicker from "./ColorPicker.svelte";

  // The colour row of one line of a graph, laid out as the accent row is: the
  // line's default as a ring first, the eight presets, and a swatch of one's
  // own after them that opens the colour picker.
  let { value, defaultValue, onChange, label, text = LINE_COLOR_CHOICE_TEXT, class: className }: LineColorChoiceProps = $props();

  let row: HTMLDivElement;
  let ownSwatch = $state<HTMLButtonElement | null>(null);
  let mixing = $state(false);
  const choices = lineColorChoices();
  const checked = $derived(lineColorChecked(value));
  const mixed = $derived(lineColorOwn(value));

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(choices[next] || undefined);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
</script>

<div data-glim="LineColorChoice" class={["glim-hue-choice", className].filter(Boolean).join(" ")}>
  <div bind:this={row} role="radiogroup" aria-label={label} style="display: contents">
    {#each choices as choice, at (choice)}
      {@const name = lineColorName(choice, text)}
      <button
        type="button"
        role="radio"
        aria-checked={at === checked}
        aria-label={name}
        title={name}
        tabindex={at === Math.max(checked, 0) ? 0 : -1}
        class={choice ? "glim-hue-disc" : "glim-hue-disc glim-line-color-default"}
        onclick={() => onChange(choice || undefined)}
        onkeydown={(e) => step(e, at)}
      >
        <span style:background={choice || undefined} style:--line-default={choice ? undefined : defaultValue}></span>
      </button>
    {/each}
  </div>
  <button
    bind:this={ownSwatch}
    type="button"
    aria-pressed={!!mixed}
    aria-label={mixed ? lineColorName(mixed, text) : text.own}
    title={mixed ? lineColorName(mixed, text) : text.ownHint}
    class="glim-hue-disc glim-hue-disc--own"
    onclick={() => (mixing = !mixing)}
  >
    <span style:background={mixed}></span>
  </button>
  {#if mixing}
    <ColorPicker value={value || defaultValue} anchor={ownSwatch} text={text.picker} names={false} onApply={(hex) => onChange(colorChoiceTaken(hex, defaultValue))} onClose={() => (mixing = false)} />
  {/if}
</div>
