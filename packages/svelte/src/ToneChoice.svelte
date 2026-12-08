<script lang="ts" module>
  import type { ToneChoiceText } from "@glimstone/core";

  export interface ToneChoiceProps {
    /** What applyTone() takes: a hex, or none to follow the accent. */
    value?: string;
    onChange: (next: string | undefined) => void;
    /** Names the radio group, such as "Ground tone". */
    label: string;
    text?: ToneChoiceText;
    class?: string;
  }
</script>

<script lang="ts">
  import { DEFAULT_ACCENT, TONE_CHOICE_TEXT, hueChoiceStep, toneChecked, toneChoices, toneName, toneOwn } from "@glimstone/core";
  import ColorPicker from "./ColorPicker.svelte";

  // The ground tone row of an app's Look page: the accent as a ring first,
  // which the stone follows until told otherwise, the eight presets, and a
  // swatch of one's own after them that opens the colour picker.
  let { value, onChange, label, text = TONE_CHOICE_TEXT, class: className }: ToneChoiceProps = $props();

  let row: HTMLDivElement;
  let ownSwatch = $state<HTMLButtonElement | null>(null);
  let mixing = $state(false);
  const choices = toneChoices();
  const checked = $derived(toneChecked(value));
  const mixed = $derived(toneOwn(value));

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(choices[next] || undefined);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
</script>

<div data-glim="ToneChoice" class={["glim-hue-choice", className].filter(Boolean).join(" ")}>
  <div bind:this={row} role="radiogroup" aria-label={label} style="display: contents">
    {#each choices as choice, at (choice)}
      {@const name = toneName(choice, text)}
      <button
        type="button"
        role="radio"
        aria-checked={at === checked}
        aria-label={name}
        title={name}
        tabindex={at === Math.max(checked, 0) ? 0 : -1}
        class={choice ? "glim-hue-disc" : "glim-hue-disc glim-tone-follow"}
        onclick={() => onChange(choice || undefined)}
        onkeydown={(e) => step(e, at)}
      >
        <span style:background={choice || undefined}></span>
      </button>
    {/each}
  </div>
  <button
    bind:this={ownSwatch}
    type="button"
    aria-pressed={!!mixed}
    aria-label={mixed ? toneName(mixed, text) : text.own}
    title={mixed ? toneName(mixed, text) : text.ownHint}
    class="glim-hue-disc glim-hue-disc--own"
    onclick={() => (mixing = !mixing)}
  >
    <span style:background={mixed}></span>
  </button>
  {#if mixing}
    <ColorPicker value={value || DEFAULT_ACCENT} anchor={ownSwatch} text={text.picker} names={false} onApply={(hex) => onChange(hex)} onClose={() => (mixing = false)} />
  {/if}
</div>
