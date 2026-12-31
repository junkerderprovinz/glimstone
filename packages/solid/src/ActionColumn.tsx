import { For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { columnIsTight, leaveBehind, openColumn, type ColumnEntryBase, type ColumnHandle } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { IconClose } from "./glyphs.tsx";
import { Lift } from "./Lift.tsx";

// Opens a button into its choices, each a button of its own in a column over
// the one that was pressed, such as the ways to add something. Mount it to
// open it, and unmount it on onClose or once an entry has run. The last entry
// stands nearest to the button and takes the focus, and Cancel covers the
// button itself.

export interface ColumnEntry extends ColumnEntryBase {
  glyph?: JSX.Element;
}

export interface ActionColumnProps {
  /** What the choice is about, for a screen reader. */
  label: string;
  /** The choices from top to bottom, the usual one last. */
  entries: ColumnEntry[];
  /** The button that opened it, or the box around it. */
  anchor: HTMLElement | null;
  text: { cancel: string };
  /** Called when nothing was chosen: Cancel, Escape and a press beside the column. */
  onClose: () => void;
}

export function ActionColumn(props: ActionColumnProps) {
  let column: HTMLDivElement | undefined;
  let handle: ColumnHandle | undefined;
  const tight = columnIsTight(props.anchor);
  onMount(() => {
    handle = openColumn(column!, props.anchor, () => props.onClose());
  });

  return (
    <Lift onLeave={() => handle?.close()}>
      <div
        ref={(el) => onCleanup(leaveBehind(el))}
        class="glim-modal-backdrop"
        onMouseDown={(e) => {
          if (!(e.target as Element).closest("button")) handle?.leave();
        }}
      >
        <div ref={column} data-glim="ActionColumn" class="glim-column">
          <div role="menu" aria-label={props.label} class="glim-column-menu">
            <For each={props.entries}>
              {(entry, i) => (
                <button
                  {...entry.attrs}
                  type="button"
                  role="menuitem"
                  disabled={entry.reason !== undefined}
                  onClick={() => handle?.choose(entry)}
                  class="glim-column-item glim-stagger-row"
                  style={{ "--row-i": props.entries.length - 1 - i() }}
                >
                  <Show when={entry.glyph}>
                    <span class="glim-column-glyph" aria-hidden="true">
                      {entry.glyph}
                    </span>
                  </Show>
                  <span class="glim-column-words">
                    <span>{entry.label}</span>
                    <Show when={entry.reason}>
                      <span class="glim-column-reason">{entry.reason}</span>
                    </Show>
                  </span>
                </button>
              )}
            </For>
          </div>
          <Button label={props.text.cancel} labelKey="cancel" glyph={<IconClose />} tone="accent" compact={tight} class="glim-column-cancel" onClick={() => handle?.leave()} />
        </div>
      </div>
    </Lift>
  );
}
