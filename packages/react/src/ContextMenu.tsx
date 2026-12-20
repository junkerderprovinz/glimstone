// A menu at a point: a right-click on a row, the More button of a list, or a
// menu of the bar. Mount it to open it and unmount it on onClose. The model,
// the placing and the keys come from menu.ts in the core.
//
// A submenu opens beside its row as a menu of its own on the body, and a
// submenu's row can open one in turn. A checkbox item leaves the menu open, so
// several can be ticked in a row; the caller flips `checked` and the row
// follows. A row with `ask` asks in place on its first press, as a
// ConfirmButton does, and runs on the second.

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  claimMenu,
  closeMenuOutside,
  focusedAsker,
  focusFirstMenuRow,
  focusMenuRow,
  focusMenuRowByLetter,
  isTypeahead,
  isMenuHead,
  menuLevels,
  menuMove,
  menuOpensSub,
  menuQuestion,
  menuRowView,
  placeMenu,
  placeSubmenu,
  returnFocus,
  watchArmed,
  type MenuEntry as CoreMenuEntry,
  type MenuHead as CoreMenuHead,
  type MenuItem as CoreMenuItem,
  portalTarget,
} from "@glimstone/core";
import { IconCheck, IconExpand, IconPencil } from "./glyphs.tsx";
import { Kbd } from "./Kbd.tsx";
import { useTipBubble } from "./useTipBubble.tsx";

export type MenuEntry = CoreMenuEntry<ReactNode>;
export type MenuItem = CoreMenuItem<ReactNode>;
export type MenuHead = CoreMenuHead<ReactNode>;

export interface ContextMenuProps {
  /** The point the menu hangs from, in viewport pixels, such as the pointer's. */
  x: number;
  y: number;
  items: MenuEntry[];
  /** Stand the menu on the point instead, for a menu opened from a bar at the bottom. */
  above?: boolean;
  /** Line the menu's end edge up with the point, for a menu opened from a button at a row's end (`menuPointUnder()`). */
  end?: boolean;
  /** The menu's accessible name. */
  label?: string;
  /** The menu element's id, for a caller or a script that looks for it. */
  id?: string;
  /** The control that opened the menu. A click on it is not a click outside,
   *  and focus goes back to it; without one, focus goes back to wherever it was. */
  opener?: HTMLElement | null;
  /** Called on every way out: a choice, Escape, Tab or a click outside. */
  onClose: () => void;
  /** Left or right on a row without a submenu, for a bar that steps to the next menu. */
  onStep?: (direction: 1 | -1) => void;
  /** Opens with the focus on the last row, as ArrowUp on a menu bar's word asks. */
  fromEnd?: boolean;
}

const viewport = () => ({ width: innerWidth, height: innerHeight });

function HeadEdit({ tip, glyph, row, onPress }: { tip: string; glyph?: ReactNode; row: number; onPress: () => void }) {
  const tooltip = useTipBubble(tip);
  return (
    <>
      <button
        ref={tooltip.ref}
        type="button"
        role="menuitem"
        tabIndex={-1}
        aria-label={tip}
        aria-describedby={tooltip.describedBy}
        {...tooltip.handlers}
        className="glim-menu-head-edit"
        data-row={row}
        onClick={onPress}
      >
        {glyph ?? <IconPencil />}
      </button>
      {tooltip.bubble}
    </>
  );
}

function Rows({
  entries,
  openAt,
  asking,
  onPick,
}: {
  entries: MenuEntry[];
  openAt?: number;
  asking?: number;
  onPick: (row: number) => void;
}) {
  return entries.map((entry, i) => {
    if (entry === "-") return <div key={i} className="glim-menu-sep" role="separator" />;
    if (isMenuHead(entry)) {
      return (
        <div key={i} className="glim-menu-head" role="presentation">
          <span>{entry.head}</span>
          {entry.edit && <HeadEdit tip={entry.edit.tip} glyph={entry.edit.glyph} row={i} onPress={() => onPick(i)} />}
        </div>
      );
    }
    const view = menuRowView(entry);
    const asks = asking === i;
    return (
      <button
        key={i}
        type="button"
        role={view.role}
        tabIndex={-1}
        aria-checked={view.role === "menuitem" ? undefined : entry.checked}
        aria-haspopup={entry.sub ? "menu" : undefined}
        aria-expanded={entry.sub ? openAt === i : undefined}
        disabled={entry.disabled}
        className={["glim-menu-item", view.current && "glim-menu-item--current", asks && "glim-menu-item--asking"].filter(Boolean).join(" ")}
        data-row={i}
        onClick={() => onPick(i)}
      >
        {view.lead === "box" ? (
          <span className="glim-checkbox-box" aria-hidden="true">
            <IconCheck />
          </span>
        ) : view.lead === "dot" ? (
          <span className="glim-menu-dot" style={{ backgroundColor: entry.color }} aria-hidden="true" />
        ) : (
          <span className="glim-menu-glyph" aria-hidden="true">
            {view.lead === "glyph" && entry.glyph}
          </span>
        )}
        <span className="glim-menu-label">{asks ? menuQuestion(entry) : entry.label}</span>
        {view.detail && !asks && <span className="glim-menu-detail">{entry.detail}</span>}
        {view.end === "submenu" && (
          <span className="glim-menu-end glim-menu-caret" aria-hidden="true">
            <IconExpand />
          </span>
        )}
        {view.end === "tick" && (
          <span className="glim-menu-end glim-menu-tick" aria-hidden="true">
            <IconCheck />
          </span>
        )}
        {view.end === "shortcut" && !asks && <Kbd className="glim-menu-end">{entry.shortcut}</Kbd>}
        {view.end === "count" && !asks && <span className="glim-menu-end glim-menu-count glim-num">{entry.count}</span>}
      </button>
    );
  });
}

type Open = { at: number; focus: boolean };

export function ContextMenu({ x, y, items, above = false, end = false, label, id, opener, onClose, onStep, fromEnd = false }: ContextMenuProps) {
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const [asker] = useState(focusedAsker);
  const [pos, setPos] = useState({ left: x, top: y });
  // The open row of each level, the first menu's first.
  const [open, setOpen] = useState<Open[]>([]);
  const [subPos, setSubPos] = useState<{ left: number; top: number }[]>([]);
  const [asking, setAsking] = useState<{ level: number; at: number } | null>(null);
  const placed = useRef<string[]>([]);
  const latest = useRef({ onClose, onStep, opener });
  useLayoutEffect(() => {
    latest.current = { onClose, onStep, opener };
  });

  const levels = menuLevels(items, open.map((o) => o.at));

  // Focus goes back only on a way out somebody chose; a click elsewhere keeps
  // the focus it gave. It reads only refs, so the first render's copy serves
  // the listeners too.
  const finish = (handBack: boolean) => {
    latest.current.onClose();
    if (handBack) returnFocus(latest.current.opener ?? asker);
  };

  useLayoutEffect(() => {
    const el = panels.current[0]!;
    setPos(placeMenu(x, y, { width: el.offsetWidth, height: el.offsetHeight }, viewport(), above, end, getComputedStyle(el).direction === "rtl"));
  }, [x, y, above, end]);

  useLayoutEffect(() => {
    const release = claimMenu(finish);
    const outside = closeMenuOutside(
      () => [...panels.current, latest.current.opener],
      () => finish(false),
    );
    if (fromEnd) focusMenuRow(panels.current[0]!, "last");
    else focusFirstMenuRow(panels.current[0]!);
    return () => {
      release();
      outside();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only the deepest level can be new: opening goes one level at a time, and
  // a level that stays where it was keeps its place and its focus.
  useLayoutEffect(() => {
    const depth = levels.length - 1;
    const key = open.slice(0, depth).map((o) => o.at).join("/");
    placed.current.length = depth;
    if (depth === 0 || placed.current[depth - 1] === key) return;
    const row = panels.current[depth - 1]?.querySelector(`[data-row="${open[depth - 1]!.at}"]`);
    const el = panels.current[depth];
    if (!row || !el) return;
    placed.current[depth - 1] = key;
    const rtl = getComputedStyle(panels.current[0]!).direction === "rtl";
    const at = placeSubmenu(row.getBoundingClientRect(), { width: el.offsetWidth, height: el.offsetHeight }, viewport(), rtl);
    setSubPos((all) => [...all.slice(0, depth - 1), at]);
    if (open[depth - 1]!.focus) focusFirstMenuRow(el);
  }, [open, levels.length]);

  useLayoutEffect(() => {
    if (!asking) return;
    const row = panels.current[asking.level]?.querySelector<HTMLElement>(`[data-row="${asking.at}"]`);
    if (!row) return;
    row.focus();
    return watchArmed(row, () => setAsking(null));
  }, [asking]);

  function pick(level: number, at: number) {
    const entry = levels[level]![at]!;
    if (entry === "-") return;
    if (isMenuHead(entry)) {
      finish(true);
      entry.edit?.onSelect();
      return;
    }
    if (menuOpensSub(entry)) {
      setOpen([...open.slice(0, level), { at, focus: true }]);
      return;
    }
    if (menuRowView(entry).staysOpen) {
      entry.onSelect?.();
      return;
    }
    if (entry.ask && (asking?.level !== level || asking.at !== at)) {
      setAsking({ level, at });
      return;
    }
    finish(true);
    entry.onSelect?.();
  }

  function keys(e: KeyboardEvent<HTMLDivElement>, level: number) {
    if (e.key === "Tab") return finish(false);
    if (isTypeahead(e.nativeEvent)) {
      if (focusMenuRowByLetter(e.currentTarget, e.key)) e.preventDefault();
      return;
    }
    const move = menuMove(e.key, getComputedStyle(e.currentTarget).direction === "rtl");
    if (!move) return;
    e.preventDefault();
    if (move !== "in" && move !== "out") return focusMenuRow(e.currentTarget, move);
    const at = Number((document.activeElement as HTMLElement | null)?.dataset.row);
    if (move === "in" && menuOpensSub(levels[level]![at])) setOpen([...open.slice(0, level), { at, focus: true }]);
    else if (level === 0) latest.current.onStep?.(move === "in" ? 1 : -1);
    else if (move === "out") {
      panels.current[level - 1]?.querySelector<HTMLElement>(`[data-row="${open[level - 1]!.at}"]`)?.focus();
      setOpen(open.slice(0, level - 1));
    }
  }

  function hover(e: MouseEvent<HTMLDivElement>, level: number) {
    const row = (e.target as Element).closest<HTMLElement>("[data-row]");
    if (!row) return;
    const at = Number(row.dataset.row);
    if (menuOpensSub(levels[level]![at])) {
      if (open[level]?.at !== at) setOpen([...open.slice(0, level), { at, focus: false }]);
    } else if (open.length > level) setOpen(open.slice(0, level));
  }

  // Every level is a menu on the body. Only the first is the component.
  const panel = (level: number) => {
    const host = level > 0 ? (levels[level - 1]![open[level - 1]!.at] as MenuItem) : undefined;
    return {
      ref: (el: HTMLDivElement | null) => {
        panels.current[level] = el;
      },
      role: "menu",
      id: host ? host.subId : id,
      "aria-label": host ? host.label : label,
      className: "glim-menu",
      style: level === 0 ? pos : (subPos[level - 1] ?? { left: 0, top: 0 }),
      onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => keys(e, level),
      onMouseOver: (e: MouseEvent<HTMLDivElement>) => hover(e, level),
      onContextMenu: (e: MouseEvent) => e.preventDefault(),
      children: <Rows entries={levels[level]!} openAt={open[level]?.at} asking={asking?.level === level ? asking.at : undefined} onPick={(i) => pick(level, i)} />,
    };
  };

  return (
    <>
      {createPortal(<div data-glim="ContextMenu" {...panel(0)} />, portalTarget(), "0")}
      {levels.slice(1).map((_, i) => createPortal(<div key={i + 1} {...panel(i + 1)} />, portalTarget(), String(i + 1)))}
    </>
  );
}
