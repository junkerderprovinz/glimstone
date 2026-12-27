// The general window: a notch with the title, a body for anything and a foot
// whose actions stand at the end. It owns the portal, its place on the stack,
// Escape, the Tab trap and the focus, so a caller only mounts it and unmounts
// it on onClose. The other props of a <div> go to the card. A `picture` turns
// the window into one that asks: the picture leads on its band and the title
// stands under it as the question.

import { children, createUniqueId, mergeProps, onCleanup, onMount, Show, splitProps, type JSX } from "solid-js";
import { focusedAsker, leaveBehind, menuIsOpen, returnFocus, stackWindow, windowFocusTarget, type WindowSize } from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { Lift } from "./Lift.tsx";
import { WindowFootRow, type WindowAction } from "./WindowFootRow.tsx";

export type { WindowSize } from "@glimstone/core";

export type { WindowAction } from "./WindowFootRow.tsx";

export interface WindowProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title" | "children" | "class" | "ref"> {
  /** The notch's words, also the window's accessible name. */
  title: string;
  /** Takes the words' place in the notch with markup, such as a count. `title` alone stays the name. */
  drawn?: JSX.Element;
  /** What is about to happen, drawn on a band above the question. */
  picture?: JSX.Element;
  /** With a picture: one quieter line under the question. */
  sub?: string;
  /** With a picture: the explanation in the (i) beside the question. */
  hint?: string;
  children: JSX.Element;
  /** The foot's buttons, in reading order. Cancel or Close is added before
   *  them unless one of them is a way out itself. */
  actions?: WindowAction[];
  /** A quiet line at the start of the foot, such as where the work carries on. */
  start?: JSX.Element;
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
  /** The card element. */
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
}

export function Window(props: WindowProps) {
  const merged = mergeProps({ actions: [], size: "normal", closeOnBackdrop: true }, props);
  const [own, rest] = splitProps(merged, ["title", "drawn", "picture", "sub", "hint", "children", "actions", "start", "size", "text", "closeOnBackdrop", "onClose", "class", "ref"]);
  const drawn = children(() => own.drawn);
  const picture = children(() => own.picture);
  let card: HTMLDivElement | undefined;
  const titleId = createUniqueId();
  // Read before the window takes the focus.
  const asker = focusedAsker();

  // Leaving takes the window off the stack at once, so the page is live again
  // by the time the caller hands the focus back to a field in it.
  let unstack: (() => void) | undefined;
  const leave = () => {
    unstack?.();
    own.onClose();
  };
  onMount(() => {
    unstack = stackWindow(() => card ?? null, leave);
    if (card) windowFocusTarget(card)?.focus();
  });
  onCleanup(() => {
    unstack?.();
    returnFocus(asker);
  });

  return (
    <Lift>
      <div
        ref={(el) => onCleanup(leaveBehind(el))}
        class="glim-modal-backdrop"
        // A press beside an open menu only closes the menu, not the window under it.
        onMouseDown={(e) => {
          if (own.closeOnBackdrop && e.target === e.currentTarget && !menuIsOpen()) leave();
        }}
      >
        <div
          data-glim="Window"
          data-glim-title={own.title}
          {...rest}
          ref={(el) => {
            card = el;
            if (typeof own.ref === "function") own.ref(el);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby={drawn() ? undefined : titleId}
          aria-label={drawn() ? own.title : undefined}
          class={["glim-modal-card", "glim-window", own.size !== "normal" && `glim-window--${own.size}`, picture() && "glim-window--picture", own.class].filter(Boolean).join(" ")}
        >
          <Show
            when={picture()}
            fallback={
              <h2 id={titleId} class="glim-window-title">
                <Badge tone="heading" size="heading" wrap insetStart={5}>
                  {drawn() ?? own.title}
                </Badge>
              </h2>
            }
          >
            <div class="glim-window-picture" aria-hidden="true">
              {picture()}
            </div>
            <div class="glim-window-ask">
              <div class="glim-window-question-row">
                <h2 id={titleId} class="glim-window-question">
                  {drawn() ?? own.title}
                </h2>
                <Show when={own.hint}>{(tip) => <InfoBubble tip={tip()} />}</Show>
              </div>
              <Show when={own.sub}>
                <p class="glim-window-sub">{own.sub}</p>
              </Show>
            </div>
          </Show>
          <div class="glim-modal-body glim-window-body">{own.children}</div>
          <WindowFootRow actions={own.actions} start={own.start} text={own.text} onClose={leave} />
        </div>
      </div>
    </Lift>
  );
}
