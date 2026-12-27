<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { WindowSize } from "@glimstone/core";
  import type { WindowAction } from "./WindowFootRow.svelte";

  export type { WindowSize } from "@glimstone/core";
  export type { WindowAction } from "./WindowFootRow.svelte";

  export interface WindowProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children" | "class"> {
    /** The notch's words, also the window's accessible name. */
    title: string;
    /** Takes the words' place in the notch with markup, such as a count. `title` alone stays the name. */
    drawn?: Snippet;
    /** What is about to happen, drawn on a band above the question. */
    picture?: Snippet;
    /** With a picture: one quieter line under the question. */
    sub?: string;
    /** With a picture: the explanation in the (i) beside the question. */
    hint?: string;
    children?: Snippet;
    /** The foot's buttons, in reading order. Cancel or Close is added before
     *  them unless one of them is a way out itself. */
    actions?: WindowAction[];
    /** A quiet line at the start of the foot, such as where the work carries on. */
    start?: string | Snippet;
    /** The width: `small` (400px) for a question, `normal` (560px) for a form,
     *  `large` (720px) for a longer form, `wide` (960px) for a list, `full` for
     *  a tool. */
    size?: WindowSize;
    /** The words of the way out the window adds. */
    text: { cancel: string; close: string };
    /** Off while the window holds typed input, which a stray press beside the
     *  card would throw away. Escape and the foot still close it. */
    closeOnBackdrop?: boolean;
    /** Called for every way out: the foot, Escape and a press beside the window. */
    onClose: () => void;
    class?: string;
    /** The card element, bound with `bind:ref`. */
    ref?: HTMLElement | null;
  }
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { focusedAsker, leaveBehind, menuIsOpen, returnFocus, stackWindow, windowFocusTarget } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import { lift } from "./lift.js";
  import WindowFootRow from "./WindowFootRow.svelte";

  // The general window: a notch with the title, a body for anything and a foot
  // whose actions stand at the end. It owns the portal, its place on the stack,
  // Escape, the Tab trap and the focus, so a caller only mounts it and unmounts
  // it on onClose. The other props of a <div> go to the card. A `picture` turns
  // the window into one that asks: the picture leads on its band and the title
  // stands under it as the question.
  let {
    title,
    drawn,
    picture,
    sub,
    hint,
    children,
    actions = [],
    start,
    size = "normal",
    text,
    closeOnBackdrop = true,
    onClose,
    class: className,
    ref = $bindable(null),
    ...rest
  }: WindowProps = $props();

  const titleId = $props.id();
  // Read before the window takes the focus.
  const asker = focusedAsker();

  // Leaving takes the window off the stack at once, so the page is live again
  // by the time the caller hands the focus back to a field in it.
  let unstack: (() => void) | undefined;
  function leave() {
    unstack?.();
    onClose();
  }
  onMount(() => {
    unstack = stackWindow(() => ref, leave);
    if (ref) windowFocusTarget(ref)?.focus();
    return () => {
      unstack?.();
      returnFocus(asker);
    };
  });

  // A press beside an open menu only closes the menu, not the window under it.
  function pressBeside(e: MouseEvent) {
    if (closeOnBackdrop && e.target === e.currentTarget && !menuIsOpen()) leave();
  }
</script>

<!-- The backdrop is lifted to the body. It stands alone in a block of its own,
     so it is the only node Svelte removes for it, wherever the caller put it. -->
{#snippet backdrop()}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="glim-modal-backdrop" {@attach lift} {@attach leaveBehind} onmousedown={pressBeside}>
    <div
      data-glim="Window"
      data-glim-title={title}
      {...rest}
      bind:this={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={drawn ? undefined : titleId}
      aria-label={drawn ? title : undefined}
      class={["glim-modal-card", "glim-window", size !== "normal" && `glim-window--${size}`, picture && "glim-window--picture", className].filter(Boolean).join(" ")}
    >
      {#if picture}
        <div class="glim-window-picture" aria-hidden="true">{@render picture()}</div>
        <div class="glim-window-ask">
          <div class="glim-window-question-row">
            <h2 id={titleId} class="glim-window-question">{#if drawn}{@render drawn()}{:else}{title}{/if}</h2>
            {#if hint}<InfoBubble tip={hint} />{/if}
          </div>
          {#if sub}<p class="glim-window-sub">{sub}</p>{/if}
        </div>
      {:else}
        <h2 id={titleId} class="glim-window-title">
          <Badge tone="heading" size="heading" wrap insetStart={5}>{#if drawn}{@render drawn()}{:else}{title}{/if}</Badge>
        </h2>
      {/if}
      <div class="glim-modal-body glim-window-body">{@render children?.()}</div>
      <WindowFootRow {actions} {start} {text} onClose={leave} />
    </div>
  </div>
{/snippet}
{@render backdrop()}
