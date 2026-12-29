<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface TextButtonProps extends Omit<HTMLButtonAttributes, "children" | "type" | "class" | "disabled"> {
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
</script>

<script lang="ts">
  // Bare words that act, for what a person seldom needs: "Forgot password?" under
  // a sign-in form, "Show the log" under a card. It has no box, so it never
  // competes with the buttons above it, and its words show in every label mode.
  let { label, href, newTab, busy, disabled, class: className = "", ...rest }: TextButtonProps = $props();
  const link = $derived(!!href && !disabled && !busy);
  const tab = $derived(link && newTab);
</script>

<svelte:element
  this={link ? "a" : "button"}
  data-glim="TextButton"
  {...rest}
  href={link ? href : undefined}
  target={tab ? "_blank" : undefined}
  rel={tab ? "noopener noreferrer" : undefined}
  type={link ? undefined : "button"}
  disabled={link ? undefined : disabled || busy}
  aria-busy={busy || undefined}
  class={`glim-text-btn ${className}`.trim()}>{label}</svelte:element
>
