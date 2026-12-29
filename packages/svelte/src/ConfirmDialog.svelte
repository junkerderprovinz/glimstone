<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { ConfirmAsk, WindowSize } from "@glimstone/core";

  export interface ConfirmDialogProps {
    /** A generic title such as "Confirm"; the call site's own text is `message`. */
    title: string;
    /** The question or explanation, also the dialog's accessible description. */
    message: string;
    /** What is about to happen, drawn on a band. The question then leads under it in place of the title, and what follows it is the quieter line. */
    picture?: Snippet;
    confirmLabel: string;
    /** Translation key behind `confirmLabel`, so the confirm button can pick
     *  a glyph. Optional: a caller passing a composed or data label has none. */
    confirmLabelKey?: string;
    cancelLabel: string;
    /** A control the confirming action needs an answer to, such as "also remove
     *  X?", shown under the message so the question is asked in one window.
     *  A switch or two, or the files it is about in a window of `size` large. */
    extra?: Snippet;
    /** Glyph for the confirm button. The action changes per call site, so no
     *  fixed key can name it; without one the button beside a glyphed Cancel
     *  looks unfinished. */
    confirmGlyph?: Snippet;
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
    /** The dialog card's root DOM node, bound with `bind:ref`, for useConfirm's focus trap. */
    ref?: HTMLElement | null;
  }
</script>

<script lang="ts">
  import { leaveBehind, splitQuestion, watchButtonRowFit } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import ConfirmButton from "./ConfirmButton.svelte";
  import { IconCancel, IconClose } from "./glyphs.js";
  import WindowLead from "./WindowLead.svelte";

  // The styled confirmation dialog that replaces window.confirm(): an anchored
  // header, a scrolling message and a footer with Cancel and Confirm. A backdrop
  // click, the header close button and Cancel all call onCancel.
  //
  // The component holds no state and never touches `document`. The companion
  // hook useConfirm owns the queue, the promise, the portal, Escape, the focus
  // trap and returning focus on close, because Escape and the trap must work
  // after focus has left this subtree.
  let {
    title,
    message,
    picture,
    confirmLabel,
    confirmLabelKey,
    confirmGlyph,
    extra,
    cancelLabel,
    closeLabel,
    confirmAsk,
    size = "small",
    busy,
    onConfirm,
    onCancel,
    ref = $bindable(null),
  }: ConfirmDialogProps = $props();
  const split = $derived(splitQuestion(message));

  // Focus lands on Cancel, the answer that changes nothing.
  let cancel = $state<HTMLElement | null>(null);
  $effect(() => cancel?.focus());
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
  {@attach leaveBehind}
  class="glim-modal-backdrop"
  onclick={(e) => {
    if (e.target === e.currentTarget) onCancel();
  }}
>
  <div
    data-glim="ConfirmDialog"
    data-glim-title={title}
    bind:this={ref}
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirmdialog-title"
    aria-describedby={picture && !split.detail ? undefined : "confirmdialog-message"}
    class={`glim-modal-card ${picture ? "glim-window glim-window--picture" : `glim-window--${size}`}`}
  >
    {#if picture}
      <WindowLead id="confirmdialog-title" subId="confirmdialog-message" {picture} title={split.question} sub={split.detail} />
      {#if extra !== undefined}<div class="glim-modal-body glim-window-body">{@render extra()}</div>{/if}
    {:else}
      <div class="glim-modal-head">
        <!-- The title is a heading badge that straddles the card's top edge
             against the outer box, which does not scroll and so does not clip it. -->
        <h2 id="confirmdialog-title" class="glim-modal-title">
          <Badge tone="heading" size="heading" wrap>{title}</Badge>
        </h2>
        {#if closeLabel !== undefined}
          <Button label={closeLabel} labelKey="common.close" glyph={IconClose} tone="neutral" onClick={onCancel} class="glim-modal-close" />
        {/if}
      </div>

      <div class="glim-modal-body">
        <div id="confirmdialog-message">
          <p class="glim-modal-question">{split.question}</p>
          {#if split.detail}<p class="glim-modal-text">{split.detail}</p>{/if}
        </div>
        {#if extra !== undefined}
          <div class="glim-modal-extra">{@render extra()}</div>
        {/if}
      </div>
    {/if}

    <div class="glim-modal-foot">
      <div {@attach watchButtonRowFit} class="glim-window-actions">
        <Button bind:ref={cancel} label={cancelLabel} labelKey="common.cancel" glyph={IconCancel} tone="neutral" disabled={busy} onClick={onCancel} />
        {#if confirmAsk}
          <ConfirmButton
            label={confirmLabel}
            labelKey={confirmLabelKey ?? null}
            glyph={confirmGlyph}
            tone="accent"
            verb={confirmAsk.verb}
            question={confirmAsk.question}
            text={confirmAsk.text}
            onArm={confirmAsk.onArm}
            {busy}
            {onConfirm}
          />
        {:else}
          <!-- Not red: the dialog's sentence is the warning, and neither button is recommended. -->
          <Button label={confirmLabel} labelKey={confirmLabelKey ?? null} glyph={confirmGlyph} tone="neutral" {busy} onClick={onConfirm} />
        {/if}
      </div>
    </div>
  </div>
</div>
