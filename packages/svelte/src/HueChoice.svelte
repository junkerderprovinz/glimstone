<script lang="ts" module>
  import type { HueChoiceText } from "@glimstone/core";

  export interface HueChoiceProps {
    /** A palette name such as "teal", a mixed `#rrggbb`, or none. */
    value?: string;
    onChange: (next: string | undefined) => void;
    /** Names the radio group, such as "Colour". */
    label: string;
    text?: HueChoiceText;
    class?: string;
  }
</script>

<script lang="ts">
  import { HUE_CHOICES, HUE_CHOICE_TEXT, hueChoiceStep, hueName, hueOwn, huePlace } from "@glimstone/core";
  import ColorPicker from "./ColorPicker.svelte";

  // The colour of an item somebody marks: no colour or one of the palette's
  // eight as a row of discs that behaves as one radio group, or a colour mixed
  // in the colour picker behind the last disc. The palette discs take the
  // palette's own variables, so they follow the colour mode and a palette
  // picked under Look.
  let { value, onChange, label, text = HUE_CHOICE_TEXT, class: className }: HueChoiceProps = $props();

  // The colour the picker starts from when nothing was mixed yet.
  const START = "#1d99f3";
  let row: HTMLDivElement;
  let ownDisc = $state<HTMLButtonElement | null>(null);
  let mixing = $state(false);
  const mixed = $derived(hueOwn(value));
  const current = $derived(mixed ? undefined : huePlace(value) === undefined ? "" : value);

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, HUE_CHOICES.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(HUE_CHOICES[next] || undefined);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  // The picker opens on the colour in force, so mixing starts from what shows.
  function start(): string {
    const at = huePlace(value);
    if (mixed) return mixed;
    if (at === undefined || !ownDisc) return START;
    return hueOwn(getComputedStyle(ownDisc).getPropertyValue(`--rb-${at}`).trim()) ?? START;
  }
</script>

<div data-glim="HueChoice" class={["glim-hue-choice", className].filter(Boolean).join(" ")}>
  <div bind:this={row} role="radiogroup" aria-label={label} style="display: contents">
    {#each HUE_CHOICES as hue, at (hue || "none")}
      {@const name = hueName(hue, text)}
      <button
        type="button"
        role="radio"
        aria-checked={hue === current}
        aria-label={name}
        title={name}
        tabindex={hue === (current ?? "") ? 0 : -1}
        class={hue ? "glim-hue-disc" : "glim-hue-disc glim-hue-disc--none"}
        onclick={() => onChange(hue || undefined)}
        onkeydown={(e) => step(e, at)}
      >
        <span style:background={hue ? `var(--rb-${at - 1})` : undefined}></span>
      </button>
    {/each}
  </div>
  <button
    bind:this={ownDisc}
    type="button"
    aria-pressed={!!mixed}
    aria-label={mixed ? hueName(mixed, text) : text.own}
    title={mixed ? hueName(mixed, text) : text.ownHint}
    class="glim-hue-disc glim-hue-disc--own"
    onclick={() => (mixing = !mixing)}
  >
    <span style:background={mixed}></span>
  </button>
  {#if mixing}
    <ColorPicker value={start()} anchor={ownDisc} text={text.picker} names={false} onApply={(hex) => onChange(hex)} onClose={() => (mixing = false)} />
  {/if}
</div>
