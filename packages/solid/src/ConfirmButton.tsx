import { createEffect, createSignal, mergeProps, onCleanup, splitProps, type JSX } from "solid-js";
import { CONFIRM_BUTTON_TEXT, confirmLabel, confirmName, confirmPress, watchArmed, type ButtonSize, type ButtonVariant, type ConfirmButtonText, type ConfirmTone, type ConfirmVerb } from "@glimstone/core";
import { Button } from "./Button.tsx";

// A button for an action that cannot be undone. The first press arms it and
// its words turn into the question, the second press does it. It falls back
// by itself after a few seconds, on Escape, and when focus or a press goes
// elsewhere, so a stray click never deletes anything.

export interface ConfirmButtonProps
  extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "class" | "disabled" | "onClick" | "title" | "type" | "autofocus"> {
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
  glyph?: JSX.Element;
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

export function ConfirmButton(props: ConfirmButtonProps) {
  const merged = mergeProps({ verb: "delete", text: CONFIRM_BUTTON_TEXT, tone: "neutral" } as const, props);
  const [, rest] = splitProps(merged, ["label", "labelKey", "verb", "question", "text", "onConfirm", "glyph", "tone", "variant", "size", "disabled", "busy", "compact", "fit", "class", "aria-label"]);
  const [armed, setArmed] = createSignal(false);
  let root!: HTMLSpanElement;
  const asked = () => confirmLabel(merged.text, merged.verb, merged.question);

  createEffect(() => {
    if (!armed()) return;
    onCleanup(watchArmed(root, () => setArmed(false)));
  });
  createEffect(() => {
    if (merged.disabled) setArmed(false);
  });

  function press() {
    const next = confirmPress(armed());
    setArmed(next.armed);
    if (next.fire) merged.onConfirm();
  }

  return (
    <span ref={root} data-glim="ConfirmButton" class="glim-confirm-button-wrap">
      <Button
        {...rest}
        aria-label={confirmName(armed(), asked(), merged["aria-label"])}
        label={armed() ? asked() : merged.label}
        labelKey={merged.labelKey}
        glyph={merged.glyph}
        // The surface tones tint their glyph on hover, which would vanish into the red.
        tone={armed() ? "accent" : merged.tone}
        variant={merged.variant}
        size={merged.size}
        disabled={merged.disabled}
        busy={merged.busy}
        compact={merged.compact && !armed()}
        keepLabel={armed()}
        onClick={press}
        class={["glim-confirm-button", armed() && "glim-confirm-button--armed", merged.class].filter(Boolean).join(" ")}
      />
      <span role="status" class="glim-sr-only">
        {armed() ? `${asked()} ${merged.text.armed}` : ""}
      </span>
    </span>
  );
}
