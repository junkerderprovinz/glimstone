import type { ButtonHTMLAttributes, Ref } from "react";

// Bare words that act, for what a person seldom needs: "Forgot password?" under
// a sign-in form, "Show the log" under a card. It has no box, so it never
// competes with the buttons above it, and its words show in every label mode.
export interface TextButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type" | "disabled"> {
  label: string;
  /** Makes it a link. A disabled one stays a disabled button. */
  href?: string;
  /** Opens the link in a tab of its own, for a page outside the app. */
  newTab?: boolean;
  /** What it started is still running: it takes no second press. */
  busy?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function TextButton({ label, href, newTab, busy, disabled, className, ...rest }: TextButtonProps) {
  const link = !!href && !disabled && !busy;
  const Element = (link ? "a" : "button") as "button";
  const own = link ? { href, ...(newTab && { target: "_blank", rel: "noopener noreferrer" }) } : { type: "button" as const, disabled: disabled || busy };
  return (
    <Element data-glim="TextButton" {...rest} {...own} aria-busy={busy || undefined} className={`glim-text-btn ${className ?? ""}`.trim()}>
      {label}
    </Element>
  );
}
