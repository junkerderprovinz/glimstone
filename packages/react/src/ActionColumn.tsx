// Opens a button into its choices, each a button of its own in a column over
// the one that was pressed, such as the ways to add something. Mount it to
// open it, and unmount it on onClose or once an entry has run. The last entry
// stands nearest to the button and takes the focus, and Cancel covers the
// button itself.

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { columnIsTight, leaveBehind, openColumn, portalTarget, type ColumnEntryBase, type ColumnHandle } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { IconClose } from "./glyphs.tsx";

export interface ColumnEntry extends ColumnEntryBase {
  glyph?: ReactNode;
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

export function ActionColumn({ label, entries, anchor, text, onClose }: ActionColumnProps) {
  const column = useRef<HTMLDivElement>(null);
  const handle = useRef<ColumnHandle>(undefined);
  const close = useRef(onClose);
  const [tight] = useState(() => columnIsTight(anchor));
  useLayoutEffect(() => {
    close.current = onClose;
  });
  useLayoutEffect(() => {
    handle.current = openColumn(column.current!, anchor, () => close.current());
    return () => handle.current?.close();
  }, [anchor]);

  return createPortal(
    <div
      ref={leaveBehind}
      className="glim-modal-backdrop"
      onMouseDown={(e) => {
        if (!(e.target as Element).closest("button")) handle.current?.leave();
      }}
    >
      <div ref={column} data-glim="ActionColumn" className="glim-column">
        <div role="menu" aria-label={label} className="glim-column-menu">
          {entries.map((entry, i) => (
            <button
              key={entry.id}
              {...entry.attrs}
              type="button"
              role="menuitem"
              disabled={entry.reason !== undefined}
              onClick={() => handle.current?.choose(entry)}
              className="glim-column-item glim-stagger-row"
              style={{ "--row-i": entries.length - 1 - i } as CSSProperties}
            >
              {entry.glyph && <span className="glim-column-glyph" aria-hidden="true">{entry.glyph}</span>}
              <span className="glim-column-words">
                <span>{entry.label}</span>
                {entry.reason && <span className="glim-column-reason">{entry.reason}</span>}
              </span>
            </button>
          ))}
        </div>
        <Button label={text.cancel} labelKey="cancel" glyph={<IconClose />} tone="accent" compact={tight} className="glim-column-cancel" onClick={() => handle.current?.leave()} />
      </div>
    </div>,
    portalTarget(),
  );
}
