<script lang="ts" module>
  import type { AccentChoiceText } from "@glimstone/core";

  export interface AccentChoiceProps {
    /** What applyAccent() takes: a hex, "system", or none for the default. */
    value?: string;
    onChange: (next: string) => void;
    /** Names the radio group, such as "Accent". */
    label: string;
    text?: AccentChoiceText;
    class?: string;
  }
</script>

<script lang="ts">
  import {
    ACCENT_CHOICE_TEXT,
    DEFAULT_ACCENT,
    MARKS,
    SYSTEM_ACCENT,
    accentChecked,
    accentChoices,
    accentName,
    accentOwn,
    contrastOn,
    hueChoiceStep,
    resolveAccent,
    subscribeSystemAccent,
    systemAccent,
  } from "@glimstone/core";
  import ColorPicker from "./ColorPicker.svelte";
  import MarkSvg from "./MarkSvg.svelte";

  // The accent row of an app's Look page: the device's own colour behind the
  // wand where it gives one, the eight presets as fixed examples, and a swatch
  // of one's own after them that opens the colour picker. The device's colour
  // comes from setSystemAccent(), so the wand shows wherever the app feeds it.
  let { value, onChange, label, text = ACCENT_CHOICE_TEXT, class: className }: AccentChoiceProps = $props();

  let system = $state(systemAccent());
  $effect(() => subscribeSystemAccent(() => (system = systemAccent())));

  let row: HTMLDivElement;
  let ownSwatch = $state<HTMLButtonElement | null>(null);
  let mixing = $state(false);
  const choices = $derived(accentChoices(system));
  const checked = $derived(accentChecked(value, system));
  const mixed = $derived(accentOwn(value));

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(choices[next]!);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
</script>

<div data-glim="AccentChoice" class={["glim-hue-choice", className].filter(Boolean).join(" ")}>
  <div bind:this={row} role="radiogroup" aria-label={label} style="display: contents">
    {#each choices as choice, at (choice)}
      {@const name = accentName(choice, text)}
      <button
        type="button"
        role="radio"
        aria-checked={at === checked}
        aria-label={name}
        title={name}
        tabindex={at === Math.max(checked, 0) ? 0 : -1}
        class={choice === SYSTEM_ACCENT ? "glim-hue-disc glim-accent-system" : "glim-hue-disc"}
        onclick={() => onChange(choice)}
        onkeydown={(e) => step(e, at)}
      >
        {#if choice === SYSTEM_ACCENT}
          <span style:background={system} style:color={contrastOn(system!)}><MarkSvg mark={MARKS.accentSystem} /></span>
        {:else}
          <span style:background={choice}></span>
        {/if}
      </button>
    {/each}
  </div>
  <button
    bind:this={ownSwatch}
    type="button"
    aria-pressed={!!mixed}
    aria-label={mixed ? accentName(mixed, text) : text.own}
    title={mixed ? accentName(mixed, text) : text.ownHint}
    class="glim-hue-disc glim-hue-disc--own"
    onclick={() => (mixing = !mixing)}
  >
    <span style:background={mixed}></span>
  </button>
  {#if mixing}
    <ColorPicker value={resolveAccent(value, system) ?? DEFAULT_ACCENT} anchor={ownSwatch} text={text.picker} names={false} onApply={(hex) => onChange(hex)} onClose={() => (mixing = false)} />
  {/if}
</div>
