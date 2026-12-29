import { splitProps, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";

// Bare words that act, for what a person seldom needs: "Forgot password?" under
// a sign-in form, "Show the log" under a card. It has no box, so it never
// competes with the buttons above it, and its words show in every label mode.
export interface TextButtonProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type" | "class" | "disabled"> {
  label: string;
  /** Makes it a link. A disabled one stays a disabled button. */
  href?: string;
  /** Opens the link in a tab of its own, for a page outside the app. */
  newTab?: boolean;
  /** What it started is still running: it takes no second press. */
  busy?: boolean;
  disabled?: boolean;
  class?: string;
}

export function TextButton(props: TextButtonProps) {
  const [own, rest] = splitProps(props, ["label", "href", "newTab", "busy", "disabled", "class"]);
  const link = () => !!own.href && !own.disabled && !own.busy;
  const tab = () => link() && own.newTab;
  return (
    <Dynamic
      component={link() ? "a" : "button"}
      data-glim="TextButton"
      {...rest}
      href={link() ? own.href : undefined}
      target={tab() ? "_blank" : undefined}
      rel={tab() ? "noopener noreferrer" : undefined}
      type={link() ? undefined : "button"}
      disabled={link() ? undefined : own.disabled || own.busy}
      aria-busy={own.busy || undefined}
      class={`glim-text-btn ${own.class ?? ""}`.trim()}
    >
      {own.label}
    </Dynamic>
  );
}
