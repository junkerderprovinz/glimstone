// useConfirm replaces window.confirm() with ConfirmDialog, keeping the
// one-question-in, boolean-out shape, only async:
//
//   const { confirm, ConfirmHost } = useConfirm({ title, cancel, confirm: "Confirm" });
//   if (!(await confirm("Delete the snapshot?", { confirmLabel: "Delete" }))) return;
//   <ConfirmHost /> once in the template
//
// One pending question per instance is enough: the dialog is modal, so a second
// confirm() cannot be triggered while one is open.

import { defineComponent, h, ref, shallowRef, Teleport, watch, type Component, type Ref } from "vue";
import { focusedAsker, returnFocus, trapDialogKeys, portalTarget, type ConfirmAsk, type WindowSize } from "@glimstone/core";
import ConfirmDialog from "./ConfirmDialog.vue";

export interface ConfirmText {
  /** The dialog's title, the same for every question, such as "Confirm". */
  title: string;
  cancel: string;
  /** The confirm button's words where a question passes none of its own. */
  confirm: string;
}

export interface ConfirmOptions {
  confirmLabel?: string;
  confirmLabelKey?: string;
  confirmGlyph?: Component;
  /** What is about to happen, drawn on a band. The question then leads under it in place of the title, and what follows it is the quieter line. */
  picture?: Component;
  /** A switch or two the answer needs, shown under the question. */
  extra?: Component;
  /** `large` for a question with a list of files or jobs in `extra`. */
  size?: WindowSize;
  /** For an action that cannot be undone: Confirm asks once more before it answers. */
  confirmAsk?: ConfirmAsk;
  /** The work a yes starts. The question stays with the busy ring until it is done, so the window under it does not flash through before the next step, and only then confirm() answers. A failure rejects confirm(). */
  run?: () => unknown;
}

export function useConfirm(text: ConfirmText) {
  const pending = shallowRef<(ConfirmOptions & { message: string }) | null>(null);
  const card = shallowRef<HTMLElement | null>(null);
  const busy = ref(false);
  let resolve: ((value: boolean | Promise<never>) => void) | null = null;
  let asker: HTMLElement | null = null;

  function confirm(message: string, options?: ConfirmOptions): Promise<boolean> {
    asker = focusedAsker();
    return new Promise((r) => {
      resolve = r;
      pending.value = { message, ...options };
    });
  }

  function settle(result: boolean | Promise<never>) {
    resolve?.(result);
    resolve = null;
    pending.value = null;
    busy.value = false;
    returnFocus(asker);
    asker = null;
  }

  /** For a caller whose question stopped making sense while it was open. */
  const dismiss = () => {
    if (!busy.value) settle(false);
  };

  useDialogKeys(() => pending.value !== null, card, dismiss);

  function yes() {
    if (busy.value) return;
    const run = pending.value?.run;
    if (!run) return settle(true);
    busy.value = true;
    Promise.resolve().then(run).then(() => settle(true), (error) => settle(Promise.reject(error)));
  }

  // An ancestor with a transform would confine a fixed backdrop to its own
  // box, so the dialog goes to <body>.
  const ConfirmHost = defineComponent(() => () => {
    const p = pending.value;
    if (!p) return null;
    return h(Teleport, { to: portalTarget() }, [
      h(
        ConfirmDialog,
        {
          ref: (c: unknown) => (card.value = (c as { card?: HTMLElement } | null)?.card ?? null),
          title: text.title,
          message: p.message,
          confirmLabel: p.confirmLabel ?? text.confirm,
          confirmLabelKey: p.confirmLabelKey,
          confirmGlyph: p.confirmGlyph,
          confirmAsk: p.confirmAsk,
          size: p.size,
          cancelLabel: text.cancel,
          busy: busy.value,
          onConfirm: yes,
          onCancel: dismiss,
        },
        { ...(p.extra && { extra: () => h(p.extra!) }), ...(p.picture && { picture: () => h(p.picture!) }) },
      ),
    ]);
  });

  return { confirm, dismiss, ConfirmHost };
}

/** Escape from anywhere and a Tab trap over the dialog's own controls while
 *  it is open, so focus never reaches the page it covers. For any other modal
 *  window too. */
export function useDialogKeys(open: () => boolean, dialog: Ref<HTMLElement | null>, onCancel: () => void): void {
  watch(
    open,
    (on, _, onCleanup) => {
      if (on) onCleanup(trapDialogKeys(() => dialog.value, onCancel));
    },
    { immediate: true },
  );
}
