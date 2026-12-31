// The column of single buttons a button opens into, such as the ways to add
// something. The frameworks draw it; where it stands, its keys and its focus
// come from here.

import { focusedAsker, returnFocus } from "./dialog.ts";
import { focusMenuRow, focusMenuRowByLetter, isTypeahead, menuMove, menuRows } from "./menu.ts";
import { stackWindow } from "./window.ts";

export interface ColumnEntryBase {
  id: string;
  label: string;
  /** Why the entry cannot be chosen, shown under its words. It holds the entry back. */
  reason?: string;
  /** Further attributes for its button, such as a data attribute a tour points at. */
  attrs?: Record<string, string>;
  onSelect: () => void;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface ColumnPlace {
  /** The edge the column hangs from, the anchor's own and the nearer one of the page. */
  side: "left" | "right";
  /** The column hangs down from an anchor in the upper half of the window. */
  below: boolean;
  /** How far the edge at `side` and the edge at the anchor stand from the page's. */
  x: number;
  y: number;
}

const EDGE = 16;

/** Where the column stands over its anchor, both measured in the window. Without an anchor it keeps to the bottom corner at the page's end. */
export function placeColumn(anchor: Box | null, page: Box, rtl = false): ColumnPlace {
  if (!anchor) return { side: rtl ? "left" : "right", below: false, x: EDGE, y: EDGE };
  const left = anchor.left + anchor.right < page.left + page.right;
  const below = anchor.top + anchor.bottom < page.top + page.bottom;
  return {
    side: left ? "left" : "right",
    below,
    x: Math.max(0, left ? anchor.left - page.left : page.right - anchor.right),
    y: Math.max(0, below ? anchor.top - page.top : page.bottom - anchor.bottom),
  };
}

/** Whether the button the column covers shows a glyph alone, so Cancel in its place does too. */
export function columnIsTight(anchor: HTMLElement | null): boolean {
  return !!anchor && anchor.offsetWidth < 1.5 * anchor.offsetHeight;
}

export interface ColumnHandle {
  /** Runs an entry with the page live again and the focus on the button, where a window it opens finds it. */
  choose: (entry: ColumnEntryBase) => void;
  leave: () => void;
  close: () => void;
}

const boxOf = (el: HTMLElement | null) => {
  const box = el?.getBoundingClientRect();
  return box?.width ? box : null;
};

/**
 * Stands a drawn column over its anchor and gives the nearest entry the focus.
 * `onClose` runs on every way out without a choice. Call `close` as the column
 * goes, however it went.
 */
export function openColumn(column: HTMLElement, anchor: HTMLElement | null, onClose: () => void): ColumnHandle {
  const asker = focusedAsker();
  const page = column.parentElement!;
  const menu = column.querySelector<HTMLElement>('[role="menu"]')!;
  let below = false;

  const place = () => {
    const rtl = getComputedStyle(page).direction === "rtl";
    const box = boxOf(anchor);
    const at = placeColumn(box, page.getBoundingClientRect(), rtl);
    below = at.below;
    column.dataset.align = (at.side === "right") === rtl ? "start" : "end";
    column.toggleAttribute("data-below", below);
    column.style.inset = `${below ? `${at.y}px` : "auto"} ${at.side === "right" ? `${at.x}px` : "auto"} ${below ? "auto" : `${at.y}px`} ${at.side === "left" ? `${at.x}px` : "auto"}`;
    column.style.setProperty("--column-edge", `${at.y}px`);
    column.style.setProperty("--column-side", `${at.x}px`);
    column.style.setProperty("--column-anchor", `${box?.width ?? 0}px`);
  };

  // Turned over, the column's first entry stands at the bottom.
  const turned = { next: "prev", prev: "next", first: "last", last: "first" } as const;
  const onKey = (e: KeyboardEvent) => {
    if (isTypeahead(e)) {
      if (focusMenuRowByLetter(menu, e.key)) e.preventDefault();
      return;
    }
    const move = menuMove(e.key);
    if (!move || move === "in" || move === "out") return;
    e.preventDefault();
    focusMenuRow(menu, below ? turned[move] : move);
  };

  const home = anchor && (anchor.matches("button, a[href]") ? anchor : anchor.querySelector<HTMLElement>("button, a[href]"));
  let open = true;
  const release = () => {
    if (!open) return;
    open = false;
    unstack();
    removeEventListener("resize", place);
    menu.removeEventListener("keydown", onKey);
    page.removeEventListener("mousedown", pressBeside);
    const active = document.activeElement;
    if (!active || active === document.body || column.contains(active)) returnFocus(home ?? asker);
  };
  const leave = () => {
    release();
    onClose();
  };
  const pressBeside = (e: MouseEvent) => {
    if ((e.target as Element).closest("button")) return;
    // The press would give the focus to the page after the column has handed it back.
    e.preventDefault();
    leave();
  };

  place();
  addEventListener("resize", place);
  menu.addEventListener("keydown", onKey);
  page.addEventListener("mousedown", pressBeside);
  const unstack = stackWindow(() => column, leave);
  menuRows(menu).at(-1)?.focus();

  return {
    choose(entry) {
      release();
      entry.onSelect();
    },
    leave,
    close: release,
  };
}
