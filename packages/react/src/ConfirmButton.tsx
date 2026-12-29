import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { CONFIRM_BUTTON_TEXT, confirmLabel, confirmName, pressConfirm, watchArmed, type ButtonSize, type ButtonVariant, type ConfirmButtonText, type ConfirmPhase, type ConfirmTone, type ConfirmVerb } from "@glimstone/core";
import { Button } from "./Button.tsx";

// A button for an action that cannot be undone. It rests like the buttons
// around it, and the first press turns its words into the question in the
// danger hue, the second press does it. It falls back by itself after a few
// seconds, on Escape, and when focus or a press goes elsewhere, so a stray
// click never deletes anything. An action that returns a promise keeps the
// question on it, with the busy ring, until it settles. At rest it is as wide
// as its own words or glyph, and it grows to ask.

export interface ConfirmButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "disabled" | "onClick" | "title" | "type" | "autoFocus"> {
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
  glyph?: ReactNode;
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
  className?: string;
}

export function ConfirmButton({
  label,
  labelKey,
  verb = "delete",
  question,
  text = CONFIRM_BUTTON_TEXT,
  onArm,
  onConfirm,
  glyph,
  tone = "neutral",
  variant,
  size,
  disabled,
  busy,
  compact,
  compactBelow,
  fit,
  className,
  "aria-label": name,
  ...rest
}: ConfirmButtonProps) {
  const [phase, setPhase] = useState<ConfirmPhase>("rest");
  const armed = phase !== "rest";
  const root = useRef<HTMLSpanElement>(null);
  const asked = confirmLabel(text, verb, question);
  const tell = useRef(onArm);
  useEffect(() => {
    tell.current = onArm;
  });
  useEffect(() => {
    if (!armed) return;
    tell.current?.(true);
    return () => tell.current?.(false);
  }, [armed]);

  useEffect(() => {
    if (phase !== "asking" || !root.current) return;
    if (disabled) return setPhase("rest");
    return watchArmed(root.current, () => setPhase("rest"));
  }, [phase, disabled]);
  useLayoutEffect(() => {
    if (phase === "done" && !busy) setPhase("rest");
  }, [phase, busy]);

  return (
    <span ref={root} data-glim="ConfirmButton" className="glim-confirm-button-wrap">
      <Button
        {...rest}
        aria-label={confirmName(armed, asked, name)}
        label={armed ? asked : label}
        labelKey={labelKey}
        glyph={glyph}
        // The surface tones tint their glyph on hover, which would vanish into the red.
        tone={armed ? "accent" : tone}
        variant={variant}
        size={size}
        disabled={disabled}
        busy={busy || phase === "running"}
        compact={compact && !armed}
        compactBelow={armed ? undefined : compactBelow}
        keepLabel={armed}
        onClick={() => pressConfirm(phase, onConfirm, setPhase, root.current)}
        className={["glim-confirm-button", armed && "glim-confirm-button--armed", className].filter(Boolean).join(" ")}
      />
      <span role="status" className="glim-sr-only">
        {phase === "asking" ? `${asked} ${text.armed}` : ""}
      </span>
    </span>
  );
}
