// The styled confirmation dialog that replaces window.confirm(): an anchored
// header, a scrolling message and a footer with Cancel and Confirm. A backdrop
// click, the header close button and Cancel all call onCancel.
//
// The component holds no state and never touches `document`. The companion
// hook useConfirm owns the queue, the promise, the portal, Escape, the focus
// trap and returning focus on close, because Escape and the trap must work
// after focus has left this subtree.
import { children, mergeProps, onCleanup, onMount, Show, type JSX } from "solid-js";
import { leaveBehind, splitQuestion, watchButtonRowFit, type ConfirmAsk, type WindowSize } from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { IconCancel, IconClose } from "./glyphs.tsx";
import { WindowLead } from "./WindowLead.tsx";

export interface ConfirmDialogProps {
  /** A generic title such as "Confirm"; the call site's own text is `message`. */
  title: string;
  /** The question or explanation, also the dialog's accessible description. */
  message: string;
  /** What is about to happen, drawn on a band. The question then leads under it in place of the title, and what follows it is the quieter line. */
  picture?: JSX.Element;
  confirmLabel: string;
  /** Translation key behind `confirmLabel`, so the confirm button can pick
   *  a glyph. Optional: a caller passing a composed or data label has none. */
  confirmLabelKey?: string;
  cancelLabel: string;
  /** A control the confirming action needs an answer to, such as "also remove
   *  X?", shown under the message so the question is asked in one window.
   *  A switch or two, or the files it is about in a window of `size` large. */
  extra?: JSX.Element;
  /** Glyph for the confirm button. The action changes per call site, so no
   *  fixed key can name it; without one the button beside a glyphed Cancel
   *  looks unfinished. */
  confirmGlyph?: JSX.Element;
  /** Accessible name for the header close button, separate from cancelLabel so
   *  the two controls are not announced alike. Leave it out and the button is
   *  not drawn, since a corner close beside Cancel reads as a second choice. */
  closeLabel?: string;
  /** Makes Confirm ask once more before it answers, as a ConfirmButton does. */
  confirmAsk?: ConfirmAsk;
  /** How wide the card is: `small` (400px) for a question, `large` (720px) for one with a list under it. A picture sets the width of its own. */
  size?: WindowSize;
  /** While what was confirmed runs: Confirm shows the busy ring and Cancel waits. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** The dialog card's root DOM node, for useConfirm's focus trap. */
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
}

export function ConfirmDialog(raw: ConfirmDialogProps) {
  const props = mergeProps({ size: "small" } as const, raw);
  const extra = children(() => props.extra);
  const picture = children(() => props.picture);
  const split = () => splitQuestion(props.message);
  let cancel: HTMLButtonElement | undefined;
  // Focus lands on Cancel, the answer that changes nothing.
  onMount(() => cancel?.focus());
  return (
    <div
      ref={(el) => onCleanup(leaveBehind(el))}
      class="glim-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onCancel();
      }}
    >
      <div
        data-glim="ConfirmDialog"
        data-glim-title={props.title}
        ref={props.ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmdialog-title"
        aria-describedby={picture() && !split().detail ? undefined : "confirmdialog-message"}
        class={`glim-modal-card ${picture() ? "glim-window glim-window--picture" : `glim-window--${props.size}`}`}
      >
        <Show
          when={picture()}
          fallback={
            <>
              <div class="glim-modal-head">
                {/* The title is a heading badge that straddles the card's top edge
                    against the outer box, which does not scroll and so does not clip it. */}
                <h2 id="confirmdialog-title" class="glim-modal-title">
                  <Badge tone="heading" size="heading" wrap>
                    {props.title}
                  </Badge>
                </h2>
                <Show when={props.closeLabel !== undefined}>
                  <Button
                    label={props.closeLabel!}
                    labelKey="common.close"
                    glyph={<IconClose />}
                    tone="neutral"
                    onClick={() => props.onCancel()}
                    class="glim-modal-close"
                  />
                </Show>
              </div>

              <div class="glim-modal-body">
                <div id="confirmdialog-message">
                  <p class="glim-modal-question">{split().question}</p>
                  <Show when={split().detail}>
                    <p class="glim-modal-text">{split().detail}</p>
                  </Show>
                </div>
                <Show when={extra() !== undefined}>
                  <div class="glim-modal-extra">{extra()}</div>
                </Show>
              </div>
            </>
          }
        >
          <WindowLead id="confirmdialog-title" subId="confirmdialog-message" picture={picture()} title={split().question} sub={split().detail} />
          <Show when={extra() !== undefined}>
            <div class="glim-modal-body glim-window-body">{extra()}</div>
          </Show>
        </Show>

        <div class="glim-modal-foot">
          <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-window-actions">
            <Button
              ref={(el) => (cancel = el)}
              label={props.cancelLabel}
              labelKey="common.cancel"
              glyph={<IconCancel />}
              tone="neutral"
              disabled={props.busy}
              onClick={() => props.onCancel()}
            />
            <Show
              when={props.confirmAsk}
              fallback={
                // Not red: the dialog's sentence is the warning, and neither button is recommended.
                <Button
                  label={props.confirmLabel}
                  labelKey={props.confirmLabelKey ?? null}
                  glyph={props.confirmGlyph}
                  tone="neutral"
                  busy={props.busy}
                  onClick={() => props.onConfirm()}
                />
              }
            >
              {(ask) => (
                <ConfirmButton
                  label={props.confirmLabel}
                  labelKey={props.confirmLabelKey ?? null}
                  glyph={props.confirmGlyph}
                  tone="accent"
                  verb={ask().verb}
                  question={ask().question}
                  text={ask().text}
                  onArm={ask().onArm}
                  busy={props.busy}
                  onConfirm={() => props.onConfirm()}
                />
              )}
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}
