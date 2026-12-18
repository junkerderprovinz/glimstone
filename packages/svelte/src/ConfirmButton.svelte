<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { ButtonSize, ButtonVariant, ConfirmButtonText, ConfirmVerb } from "@glimstone/core";

  export interface ConfirmButtonProps {
    /** The verb at rest, such as "Delete". */
    label: string;
    /** The translation key behind `label`, which picks the glyph; see Button. */
    labelKey: string | null;
    /** Which question the armed button asks. */
    verb?: ConfirmVerb;
    /** A question of the caller's own, such as "Really remove the location?", in place of the verb's. */
    question?: string;
    /** The questions and the screen reader line, in the app's language; componentText(lang).confirmButton. */
    text?: ConfirmButtonText;
    /** Called on the second press. */
    onConfirm: () => void;
    glyph?: Snippet;
    variant?: ButtonVariant;
    size?: ButtonSize;
    disabled?: boolean;
    busy?: boolean;
    compact?: boolean;
    /** Rests as wide as its own glyph and words instead of holding the width of its question, and grows to ask. */
    fit?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { CONFIRM_BUTTON_TEXT, confirmLabel, confirmPress, confirmStage, watchArmed } from "@glimstone/core";
  import Button from "./Button.svelte";

  // A button for an action that cannot be undone. The first press arms it and
  // its words turn into the question, the second press does it. It falls back
  // by itself after a few seconds, on Escape, and when focus or a press goes
  // elsewhere, so a stray click never deletes anything.
  let {
    label,
    labelKey,
    verb = "delete",
    question,
    text = CONFIRM_BUTTON_TEXT,
    onConfirm,
    glyph,
    variant,
    size,
    disabled = false,
    busy = false,
    compact = false,
    fit = false,
    class: className,
  }: ConfirmButtonProps = $props();

  let armed = $state(false);
  let root: HTMLSpanElement;
  const asked = $derived(confirmLabel(text, verb, question));

  $effect(() => {
    if (!armed) return;
    return watchArmed(root, () => (armed = false));
  });
  $effect(() => {
    if (disabled) armed = false;
  });

  function press() {
    const next = confirmPress(armed);
    armed = next.armed;
    if (next.fire) onConfirm();
  }
</script>

<span bind:this={root} data-glim="ConfirmButton" class="glim-confirm-button-wrap">
  <Button
    label={armed ? asked : label}
    {labelKey}
    {glyph}
    tone="accent"
    {variant}
    {size}
    {disabled}
    {busy}
    compact={compact && !armed}
    keepLabel={armed}
    stage={confirmStage(label, asked, { compact, fit })}
    onClick={press}
    class={["glim-confirm-button", armed && "glim-confirm-button--armed", fit && "glim-confirm-button--fit", className].filter(Boolean).join(" ")}
  />
  <span role="status" class="glim-sr-only">{armed ? `${asked} ${text.armed}` : ""}</span>
</span>
