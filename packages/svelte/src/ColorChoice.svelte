<script lang="ts" module>
  import type { ColorChoiceText } from "@glimstone/core";

  export interface ColorChoiceProps {
    /** The colour as `#rrggbb`, or none while the default stands. */
    value?: string;
    /** The app's own colour for it, as `#rrggbb`. */
    defaultValue: string;
    /** Called with the colour taken, or nothing when it is the default again. */
    onChange: (next: string | undefined) => void;
    /** Names the swatch, such as "Download line"; inside a FieldRow it takes the row's label. */
    label?: string;
    text?: ColorChoiceText;
    class?: string;
  }
</script>

<script lang="ts">
  import { COLOR_CHOICE_TEXT, colorChoiceShown, colorChoiceTaken } from "@glimstone/core";
  import Button from "./Button.svelte";
  import ColorPicker from "./ColorPicker.svelte";
  import { useFieldName } from "./fieldName.js";
  import { IconResetArrow } from "./glyphs.js";

  // A colour an app lets somebody change from its own default, such as a line
  // of a graph: one swatch that opens the colour picker, and Reset colour
  // beside it while another colour is in force. It goes in a FieldRow.
  let { value, defaultValue, onChange, label, text = COLOR_CHOICE_TEXT, class: className }: ColorChoiceProps = $props();

  const name = useFieldName(() => label);
  let swatch = $state<HTMLButtonElement | null>(null);
  let mixing = $state(false);
  const shown = $derived(colorChoiceShown(value, defaultValue));
</script>

<div data-glim="ColorChoice" class={["glim-hue-choice", className].filter(Boolean).join(" ")}>
  <button
    bind:this={swatch}
    type="button"
    aria-label={name() ? `${name()}, ${shown.color}` : shown.color}
    aria-expanded={mixing}
    title={text.pick}
    class="glim-hue-disc glim-color-choice-swatch"
    onclick={() => (mixing = !mixing)}
  >
    <span style:background={shown.color}></span>
  </button>
  {#if shown.changed}
    <Button label={text.reset} labelKey={null} glyph={IconResetArrow} onClick={() => onChange(undefined)} />
  {/if}
  {#if mixing}
    <ColorPicker
      value={shown.color}
      anchor={swatch}
      text={text.picker}
      names={false}
      onApply={(hex) => onChange(colorChoiceTaken(hex, defaultValue))}
      onClose={() => (mixing = false)}
    />
  {/if}
</div>
