import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { focusedAsker, returnFocus, trapDialogKeys, portalTarget, type ConfirmAsk, type WindowSize } from "@glimstone/core";
import { ConfirmDialog } from "./ConfirmDialog.tsx";

// useConfirm replaces window.confirm() with ConfirmDialog, keeping the
// one-question-in, boolean-out shape, only async:
//
//   const { confirm, confirmDialog } = useConfirm({ title, cancel });
//   if (!(await confirm("Delete the snapshot?", { confirmLabel: "Delete" }))) return;
//   return <>... {confirmDialog}</>;
//
// The hook owns everything that needs `document`, so ConfirmDialog stays a plain
// component: the portal, a document-level Escape listener (an onKeyDown on the
// dialog stops firing once focus falls to <body>), a Tab trap, and returning
// focus to the control that asked on every way out.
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
  confirmGlyph?: ReactNode;
  /** What is about to happen, drawn on a band. The question then leads under it in place of the title, and what follows it is the quieter line. */
  picture?: ReactNode;
  /** A switch or two the answer needs, shown under the question. */
  extra?: ReactNode;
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
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const resolveRef = useRef<((value: boolean | Promise<never>) => void) | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const askerRef = useRef<HTMLElement | null>(null);

  const confirm = useCallback((message: string, options?: ConfirmOptions) => {
    askerRef.current = focusedAsker();
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
      setPending({ message, ...options });
    });
  }, []);

  const settle = useCallback((result: boolean | Promise<never>) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setPending(null);
    setBusy(false);
    returnFocus(askerRef.current);
    askerRef.current = null;
  }, []);

  /** For a caller whose question stopped making sense while it was open. */
  const dismiss = useCallback(() => {
    if (!busy) settle(false);
  }, [busy, settle]);
  useDialogKeys(pending !== null, dialogRef, dismiss);

  function yes() {
    if (busy) return;
    if (!pending?.run) return settle(true);
    setBusy(true);
    Promise.resolve().then(pending.run).then(() => settle(true), (error) => settle(Promise.reject(error)));
  }

  // An ancestor with a transform would confine a fixed backdrop to its own box,
  // so the dialog goes to <body>.
  const confirmDialog = pending
    ? createPortal(
        <ConfirmDialog
          ref={dialogRef}
          title={text.title}
          message={pending.message}
          confirmLabel={pending.confirmLabel ?? text.confirm}
          confirmLabelKey={pending.confirmLabelKey}
          confirmGlyph={pending.confirmGlyph}
          cancelLabel={text.cancel}
          extra={pending.extra}
          size={pending.size}
          picture={pending.picture}
          confirmAsk={pending.confirmAsk}
          busy={busy}
          onConfirm={yes}
          onCancel={dismiss}
        />,
        portalTarget(),
      )
    : null;

  return { confirm, confirmDialog, dismiss };
}

/** Escape from anywhere and a Tab trap over the dialog's own controls, so focus
 *  never reaches the page it covers. Exported for any other modal window. */
export function useDialogKeys(open: boolean, dialogRef: RefObject<HTMLDivElement | null>, onCancel: () => void): void {
  useEffect(() => (open ? trapDialogKeys(() => dialogRef.current, onCancel) : undefined), [open, dialogRef, onCancel]);
}
