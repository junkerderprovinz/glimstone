import { createEffect, createSignal, onCleanup, Show, type JSX } from "solid-js";
import { focusedAsker, returnFocus, trapDialogKeys, type ConfirmAsk, type WindowSize } from "@glimstone/core";
import { ConfirmDialog } from "./ConfirmDialog.tsx";
import { Lift } from "./Lift.tsx";

// useConfirm replaces window.confirm() with ConfirmDialog, keeping the
// one-question-in, boolean-out shape, only async:
//
//   const { confirm, confirmDialog } = useConfirm({ title, cancel, confirm });
//   if (!(await confirm("Delete the snapshot?", { confirmLabel: "Delete" }))) return;
//   return <>... {confirmDialog}</>;
//
// The hook owns everything that needs `document`, so ConfirmDialog stays a plain
// component: the portal, a document-level Escape listener, a Tab trap, and
// returning focus to the control that asked on every way out.
//
// One pending question per instance is enough: the dialog is modal, so a second
// confirm() cannot be triggered while one is open.

export interface ConfirmText {
  /** The dialog's title, the same for every question, such as "Confirm". */
  title: string;
  cancel: string;
  /** The confirm button's words where a question passes none of its own. */
  confirm: string;
}

export interface ConfirmOptions {
  /** The words of the action being confirmed, so the answer repeats "Delete"
   *  rather than a bare "Confirm". */
  confirmLabel?: string;
  /** Translation key behind confirmLabel, so the confirm button shows its glyph. */
  confirmLabelKey?: string;
  confirmGlyph?: JSX.Element;
  /** What is about to happen, drawn on a band. The question then leads under it in place of the title, and what follows it is the quieter line. */
  picture?: JSX.Element;
  /** A switch or two the answer needs, shown under the question. */
  extra?: JSX.Element;
  /** `large` for a question with a list of files or jobs in `extra`. */
  size?: WindowSize;
  /** For an action that cannot be undone: Confirm asks once more before it answers. */
  confirmAsk?: ConfirmAsk;
  /** The work a yes starts. The question stays with the busy ring until it is done, so the window under it does not flash through before the next step, and only then confirm() answers. A failure rejects confirm(). */
  run?: () => unknown;
}

interface Pending extends ConfirmOptions {
  message: string;
}

export function useConfirm(text: ConfirmText) {
  const [pending, setPending] = createSignal<Pending | null>(null);
  const [busy, setBusy] = createSignal(false);
  let resolve: ((value: boolean | Promise<never>) => void) | null = null;
  let dialog: HTMLDivElement | undefined;
  let asker: HTMLElement | null = null;

  const confirm = (message: string, options?: ConfirmOptions) => {
    asker = focusedAsker();
    return new Promise<boolean>((r) => {
      resolve = r;
      setPending({ message, ...options });
    });
  };

  const settle = (result: boolean | Promise<never>) => {
    resolve?.(result);
    resolve = null;
    setPending(null);
    setBusy(false);
    returnFocus(asker);
    asker = null;
  };

  /** For a caller whose question stopped making sense while it was open. */
  const dismiss = () => {
    if (!busy()) settle(false);
  };
  useDialogKeys(() => pending() !== null, () => dialog ?? null, dismiss);

  const yes = () => {
    if (busy()) return;
    const run = pending()?.run;
    if (!run) return settle(true);
    setBusy(true);
    Promise.resolve().then(run).then(() => settle(true), (error) => settle(Promise.reject(error)));
  };

  // An ancestor with a transform would confine a fixed backdrop to its own box,
  // so the dialog goes to <body>.
  const confirmDialog = (
    <Show when={pending()}>
      {(p) => (
        <Lift>
          <ConfirmDialog
            ref={dialog}
            title={text.title}
            message={p().message}
            picture={p().picture}
            confirmLabel={p().confirmLabel ?? text.confirm}
            confirmLabelKey={p().confirmLabelKey}
            confirmGlyph={p().confirmGlyph}
            cancelLabel={text.cancel}
            extra={p().extra}
            size={p().size}
            confirmAsk={p().confirmAsk}
            busy={busy()}
            onConfirm={yes}
            onCancel={dismiss}
          />
        </Lift>
      )}
    </Show>
  );

  return { confirm, confirmDialog, dismiss };
}

/** Escape from anywhere and a Tab trap over the dialog's own controls, so focus
 *  never reaches the page it covers. Exported for any other modal window. */
export function useDialogKeys(open: () => boolean, dialog: () => HTMLElement | null, onCancel: () => void): void {
  createEffect(() => {
    if (open()) onCleanup(trapDialogKeys(dialog, onCancel));
  });
}
