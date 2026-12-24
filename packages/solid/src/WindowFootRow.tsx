import { children, createMemo, Index, onCleanup, onMount, Show, type JSX } from "solid-js";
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
  glyph?: JSX.Element;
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

export function WindowFootRow(props: {
  actions: WindowAction[];
  start?: JSX.Element;
  text: { cancel: string; close: string };
  onClose: () => void;
}) {
  const start = children(() => props.start);
  const hasStart = createMemo(() => footStartShows(start()));
  const foot = createMemo(() =>
    windowFoot<WindowAction>(props.actions, hasStart(), {
      cancel: { label: props.text.cancel, labelKey: "common.cancel", glyph: <IconCancel />, wayOut: true },
      close: { label: props.text.close, labelKey: "common.close", glyph: <IconClose />, wayOut: true },
    }),
  );
  return (
    <Show when={foot().length > 0}>
      <div class="glim-modal-foot">
        <Show when={hasStart()}>
          <span class="glim-window-start">{start()}</span>
        </Show>
        <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-window-actions">
          {/* By place, since an app that writes its actions inline hands over new
              ones with every change, and a button would lose its question. */}
          <Index each={foot()}>
            {(a) => {
              const shared = () => ({ ...a().attrs, label: a().label, labelKey: a().labelKey, busy: a().busy, title: a().title, disabled: a().disabled });
              const run = () => runWindowAction(a(), () => props.onClose());
              return (
                <Show
                  when={a().ask}
                  fallback={<Button {...shared()} glyph={a().glyph} tone={a().tone ?? (a().primary ? "accent" : "neutral")} onClick={() => void run()} />}
                >
                  {(ask) => <ConfirmButton {...shared()} {...ask()} glyph={a().glyph} tone={a().primary ? "accent" : "neutral"} onConfirm={run} />}
                </Show>
              );
            }}
          </Index>
        </div>
      </div>
    </Show>
  );
}
