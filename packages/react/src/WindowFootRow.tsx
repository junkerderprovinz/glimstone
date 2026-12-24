import type { ReactNode } from "react";
import { footStartShows, runWindowAction, watchButtonRowFit, windowFoot, type ButtonTone, type ConfirmAsk, type WindowAnswer } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { IconCancel, IconClose } from "./glyphs.tsx";

// The foot of a Window or a Sheet: a quiet start line and the actions at the
// end, with Cancel or Close added by windowFoot() in the core.

export interface WindowAction {
  label: string;
  /** The translation key behind `label`, which picks the glyph, or `null`. */
  labelKey: string | null;
  glyph?: ReactNode;
  /** The forward action, filled with the accent and placed last. */
  primary?: boolean;
  /** This action already leaves the window, so no Cancel or Close is added. */
  wayOut?: boolean;
  /** For an action that cannot be undone: the first press asks on the button, as a ConfirmButton does, and the second runs it. */
  ask?: ConfirmAsk;
  disabled?: boolean;
  /** Its fill once it has run, such as `ok` or `danger`, in place of the accent or the neutral grey. */
  tone?: ButtonTone;
  /** The busy ring in place of the glyph while it runs. The words, and so the width, stay. */
  busy?: boolean;
  /** What changes, such as how a test came out, in the button's bubble. */
  title?: string;
  /** Attributes for the action's button, such as a data hook. */
  attrs?: Record<string, string>;
  /** Runs on press. The window closes afterwards unless it returns false. One with `ask` may return a promise: its question stays, with the busy ring, and the window waits for the answer. */
  onClick?: () => WindowAnswer | Promise<WindowAnswer>;
}

export function WindowFootRow({
  actions,
  start,
  text,
  onClose,
}: {
  actions: WindowAction[];
  start?: ReactNode;
  text: { cancel: string; close: string };
  onClose: () => void;
}) {
  const hasStart = footStartShows(start);
  const foot = windowFoot<WindowAction>(actions, hasStart, {
    cancel: { label: text.cancel, labelKey: "common.cancel", glyph: <IconCancel />, wayOut: true },
    close: { label: text.close, labelKey: "common.close", glyph: <IconClose />, wayOut: true },
  });
  if (foot.length === 0) return null;
  return (
    <div className="glim-modal-foot">
      {hasStart && <span className="glim-window-start">{start}</span>}
      <div ref={watchButtonRowFit} className="glim-window-actions">
        {foot.map((a, i) => {
          const shared = { ...a.attrs, label: a.label, labelKey: a.labelKey, glyph: a.glyph, busy: a.busy, title: a.title, disabled: a.disabled };
          const run = () => runWindowAction(a, onClose);
          return a.ask ? (
            <ConfirmButton key={i} {...shared} {...a.ask} tone={a.primary ? "accent" : "neutral"} onConfirm={run} />
          ) : (
            <Button key={i} {...shared} tone={a.tone ?? (a.primary ? "accent" : "neutral")} onClick={() => void run()} />
          );
        })}
      </div>
    </div>
  );
}
