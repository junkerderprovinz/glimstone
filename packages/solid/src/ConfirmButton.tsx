import { createEffect, createMemo, createSignal, mergeProps, onCleanup, splitProps, untrack, type JSX } from "solid-js";
import { CONFIRM_BUTTON_TEXT, confirmLabel, confirmName, pressConfirm, watchArmed, type ButtonSize, type ButtonVariant, type ConfirmButtonText, type ConfirmPhase, type ConfirmTone, type ConfirmVerb } from "@glimstone/core";
import { Button } from "./Button.tsx";

// A button for an action that cannot be undone. The first press arms it and
// its words turn into the question, the second press does it. It falls back
// by itself after a few seconds, on Escape, and when focus or a press goes
// elsewhere, so a stray click never deletes anything. An action that returns a
// promise keeps the question on it, with the busy ring, until it settles.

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
  /** Hears true when the button starts to ask and false once it rests again, so the app can say beside it what the second press does. */
  onArm?: (armed: boolean) => void;
  /** Called on the second press. The question stays, with the busy ring, until a promise it returns settles. */
  onConfirm: () => unknown;
  glyph?: JSX.Element;
  /** How it looks at rest; "accent" only for a window's main button. */
  tone?: ConfirmTone;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  busy?: boolean;
  compact?: boolean;
  /** Turns compact while the window is narrower than this many pixels. The question shows its words there too. */
  compactBelow?: number;
  /** Extra explanation, or why it is unavailable; see Button. */
  title?: string;
  /** @deprecated Every ConfirmButton rests as wide as its own words and grows to ask. */
  fit?: boolean;
  class?: string;
}

export function ConfirmButton(props: ConfirmButtonProps) {
  const merged = mergeProps({ verb: "delete", text: CONFIRM_BUTTON_TEXT, tone: "neutral" } as const, props);
  const [, rest] = splitProps(merged, ["label", "labelKey", "verb", "question", "text", "onArm", "onConfirm", "glyph", "tone", "variant", "size", "disabled", "busy", "compact", "compactBelow", "fit", "class", "aria-label"]);
  const [phase, setPhase] = createSignal<ConfirmPhase>("rest");
  const armed = createMemo(() => phase() !== "rest");
  let root!: HTMLSpanElement;
  const asked = () => confirmLabel(merged.text, merged.verb, merged.question);

  createEffect(() => {
    if (!armed()) return;
    untrack(() => merged.onArm?.(true));
    onCleanup(() => merged.onArm?.(false));
  });
  createEffect(() => {
    if (phase() !== "asking") return;
    if (merged.disabled) setPhase("rest");
    else onCleanup(watchArmed(root, () => setPhase("rest")));
  });
  createEffect(() => {
    if (phase() === "done" && !merged.busy) setPhase("rest");
  });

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
        busy={merged.busy || phase() === "running"}
        compact={merged.compact && !armed()}
        compactBelow={armed() ? undefined : merged.compactBelow}
        keepLabel={armed()}
        onClick={() => pressConfirm(phase(), () => merged.onConfirm(), setPhase, root)}
        class={["glim-confirm-button", armed() && "glim-confirm-button--armed", merged.class].filter(Boolean).join(" ")}
      />
      <span role="status" class="glim-sr-only">
        {phase() === "asking" ? `${asked()} ${merged.text.armed}` : ""}
      </span>
    </span>
  );
}
