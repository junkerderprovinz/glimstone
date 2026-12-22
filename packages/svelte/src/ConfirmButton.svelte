<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import type { ButtonSize, ButtonVariant, ConfirmButtonText, ConfirmTone, ConfirmVerb } from "@glimstone/core";

  export interface ConfirmButtonProps extends Omit<HTMLButtonAttributes, "children" | "class" | "disabled" | "onclick" | "title" | "type" | "autofocus"> {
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
    /** How it looks at rest; "accent" only for a window's main button. */
    tone?: ConfirmTone;
    variant?: ButtonVariant;
    size?: ButtonSize;
    disabled?: boolean;
    busy?: boolean;
    compact?: boolean;
    /** Extra explanation, or why it is unavailable; see Button. */
    title?: string;
    /** @deprecated Every ConfirmButton rests as wide as its own words and grows to ask. */
    fit?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { CONFIRM_BUTTON_TEXT, confirmLabel, confirmName, confirmPress, watchArmed } from "@glimstone/core";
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
    tone = "neutral",
    variant,
    size,
    disabled = false,
    busy = false,
    compact = false,
    fit,
    class: className,
    "aria-label": name,
    ...rest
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

<!-- Asking, it takes the accent tone: the surface tones tint their glyph on hover, which would vanish into the red. -->
<span bind:this={root} data-glim="ConfirmButton" class="glim-confirm-button-wrap">
  <Button
    {...rest}
    aria-label={confirmName(armed, asked, name ?? undefined)}
    label={armed ? asked : label}
    {labelKey}
    {glyph}
    tone={armed ? "accent" : tone}
    {variant}
    {size}
    {disabled}
    {busy}
    compact={compact && !armed}
    keepLabel={armed}
    onClick={press}
    class={["glim-confirm-button", armed && "glim-confirm-button--armed", className].filter(Boolean).join(" ")}
  />
  <span role="status" class="glim-sr-only">{armed ? `${asked} ${text.armed}` : ""}</span>
</span>
