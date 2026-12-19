// A menu at a point: a right-click on a row, the More button of a list, or a
// menu of the bar. Mount it to open it and unmount it on onClose. The model,
// the placing and the keys come from menu.ts in the core.
//
// A submenu opens beside its row as a menu of its own on the body, and a
// submenu's row can open one in turn. A checkbox item leaves the menu open, so
// several can be ticked in a row; the caller flips `checked` and the row
// follows. A row with `ask` asks in place on its first press, as a
// ConfirmButton does, and runs on the second.

import { createEffect, createMemo, createSignal, Index, Match, mergeProps, onCleanup, onMount, Show, Switch, type JSX } from "solid-js";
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
} from "@glimstone/core";
import { IconCheck, IconExpand, IconPencil } from "./glyphs.tsx";
import { Kbd } from "./Kbd.tsx";
import { Lift } from "./Lift.tsx";
import { useTipBubble } from "./useTipBubble.tsx";

export type MenuEntry = CoreMenuEntry<JSX.Element>;
export type MenuItem = CoreMenuItem<JSX.Element>;
export type MenuHead = CoreMenuHead<JSX.Element>;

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
const px = (at: { left: number; top: number }) => ({ left: `${at.left}px`, top: `${at.top}px` });

function HeadEdit(props: { tip: string; glyph?: JSX.Element; row: number; onPress: () => void }) {
  const tooltip = useTipBubble(() => props.tip);
  return (
    <>
      <button
        ref={tooltip.ref}
        type="button"
        role="menuitem"
        tabIndex={-1}
        aria-label={props.tip}
        aria-describedby={tooltip.describedBy()}
        onMouseEnter={tooltip.handlers.onMouseEnter}
        onMouseLeave={tooltip.handlers.onMouseLeave}
        onFocus={tooltip.handlers.onFocus}
        onBlur={tooltip.handlers.onBlur}
        class="glim-menu-head-edit"
        data-row={props.row}
        onClick={() => props.onPress()}
      >
        {props.glyph ?? <IconPencil />}
      </button>
      {tooltip.bubble}
    </>
  );
}

function ItemRow(props: { entry: MenuItem; row: number; openAt?: number; asks: boolean; onPick: () => void }) {
  const view = createMemo(() => menuRowView(props.entry));
  return (
    <button
      type="button"
      role={view().role}
      tabIndex={-1}
      aria-checked={view().role === "menuitem" ? undefined : props.entry.checked}
      aria-haspopup={props.entry.sub ? "menu" : undefined}
      aria-expanded={props.entry.sub ? props.openAt === props.row : undefined}
      disabled={props.entry.disabled}
      class={["glim-menu-item", view().current && "glim-menu-item--current", props.asks && "glim-menu-item--asking"].filter(Boolean).join(" ")}
      data-row={props.row}
      onClick={() => props.onPick()}
    >
      <Switch
        fallback={
          <span class="glim-menu-glyph" aria-hidden="true">
            {view().lead === "glyph" && props.entry.glyph}
          </span>
        }
      >
        <Match when={view().lead === "box"}>
          <span class="glim-checkbox-box" aria-hidden="true">
            <IconCheck />
          </span>
        </Match>
        <Match when={view().lead === "dot"}>
          <span class="glim-menu-dot" style={{ "background-color": props.entry.color }} aria-hidden="true" />
        </Match>
      </Switch>
      <span class="glim-menu-label">{props.asks ? menuQuestion(props.entry) : props.entry.label}</span>
      <Show when={view().detail && !props.asks}>
        <span class="glim-menu-detail">{props.entry.detail}</span>
      </Show>
      <Show when={view().end === "submenu"}>
        <span class="glim-menu-end glim-menu-caret" aria-hidden="true">
          <IconExpand />
        </span>
      </Show>
      <Show when={view().end === "tick"}>
        <span class="glim-menu-end glim-menu-tick" aria-hidden="true">
          <IconCheck />
        </span>
      </Show>
      <Show when={view().end === "shortcut" && !props.asks}>
        <Kbd class="glim-menu-end">{props.entry.shortcut}</Kbd>
      </Show>
      <Show when={view().end === "count" && !props.asks}>
        <span class="glim-menu-end glim-menu-count glim-num">{props.entry.count}</span>
      </Show>
    </button>
  );
}

// Rows keep their elements while the entries change, so a ticked checkbox
// keeps the focus.
function Rows(props: { entries: MenuEntry[]; openAt?: number; asking?: number; onPick: (row: number) => void }) {
  return (
    <Index each={props.entries}>
      {(entry, i) => {
        const head = () => {
          const e = entry();
          return e !== "-" && isMenuHead(e) ? e : undefined;
        };
        const item = () => {
          const e = entry();
          return e !== "-" && !isMenuHead(e) ? e : undefined;
        };
        return (
          <Switch fallback={<div class="glim-menu-sep" role="separator" />}>
            <Match when={head()}>
              {(h) => (
                <div class="glim-menu-head" role="presentation">
                  <span>{h().head}</span>
                  <Show when={h().edit}>{(edit) => <HeadEdit tip={edit().tip} glyph={edit().glyph} row={i} onPress={() => props.onPick(i)} />}</Show>
                </div>
              )}
            </Match>
            <Match when={item()}>{(it) => <ItemRow entry={it()} row={i} openAt={props.openAt} asks={props.asking === i} onPick={() => props.onPick(i)} />}</Match>
          </Switch>
        );
      }}
    </Index>
  );
}

type Open = { at: number; focus: boolean };

export function ContextMenu(props: ContextMenuProps) {
  const merged = mergeProps({ above: false, end: false, fromEnd: false }, props);
  const panels: (HTMLDivElement | undefined)[] = [];
  const asker = focusedAsker();
  const [pos, setPos] = createSignal({ left: merged.x, top: merged.y });
  // The open row of each level, the first menu's first.
  const [open, setOpen] = createSignal<Open[]>([]);
  const [subPos, setSubPos] = createSignal<{ left: number; top: number }[]>([]);
  const [asking, setAsking] = createSignal<{ level: number; at: number } | null>(null);
  const placed: string[] = [];

  const levels = createMemo(() => menuLevels(merged.items, open().map((o) => o.at)));

  // Focus goes back only on a way out somebody chose; a click elsewhere keeps
  // the focus it gave. The opener is read first, since closing unmounts the
  // menu and the caller may forget it.
  const finish = (handBack: boolean) => {
    const back = merged.opener ?? asker;
    merged.onClose();
    if (handBack) returnFocus(back);
  };

  createEffect(() => {
    const menu = panels[0]!;
    setPos(placeMenu(merged.x, merged.y, { width: menu.offsetWidth, height: menu.offsetHeight }, viewport(), merged.above, merged.end, getComputedStyle(menu).direction === "rtl"));
  });

  onMount(() => {
    const release = claimMenu(finish);
    const outside = closeMenuOutside(
      () => [...panels, merged.opener],
      () => finish(false),
    );
    if (merged.fromEnd) focusMenuRow(panels[0]!, "last");
    else focusFirstMenuRow(panels[0]!);
    onCleanup(() => {
      release();
      outside();
    });
  });

  // Only the deepest level can be new: opening goes one level at a time, and
  // a level that stays where it was keeps its place and its focus.
  createEffect(() => {
    const path = open();
    const depth = levels().length - 1;
    const key = path.slice(0, depth).map((o) => o.at).join("/");
    placed.length = depth;
    if (depth === 0 || placed[depth - 1] === key) return;
    const row = panels[depth - 1]?.querySelector(`[data-row="${path[depth - 1]!.at}"]`);
    const el = panels[depth];
    if (!row || !el) return;
    placed[depth - 1] = key;
    const rtl = getComputedStyle(panels[0]!).direction === "rtl";
    const at = placeSubmenu(row.getBoundingClientRect(), { width: el.offsetWidth, height: el.offsetHeight }, viewport(), rtl);
    setSubPos((all) => [...all.slice(0, depth - 1), at]);
    if (path[depth - 1]!.focus) focusFirstMenuRow(el);
  });

  createEffect(() => {
    const ask = asking();
    if (!ask) return;
    const row = panels[ask.level]?.querySelector<HTMLElement>(`[data-row="${ask.at}"]`);
    if (!row) return;
    row.focus();
    onCleanup(watchArmed(row, () => setAsking(null)));
  });

  function pick(level: number, at: number) {
    const entry = levels()[level]![at]!;
    if (entry === "-") return;
    if (isMenuHead(entry)) {
      finish(true);
      entry.edit?.onSelect();
      return;
    }
    if (menuOpensSub(entry)) {
      setOpen([...open().slice(0, level), { at, focus: true }]);
      return;
    }
    if (menuRowView(entry).staysOpen) {
      entry.onSelect?.();
      return;
    }
    const ask = asking();
    if (entry.ask && (ask?.level !== level || ask.at !== at)) {
      setAsking({ level, at });
      return;
    }
    finish(true);
    entry.onSelect?.();
  }

  function keys(e: KeyboardEvent & { currentTarget: HTMLDivElement }, level: number) {
    if (e.key === "Tab") return finish(false);
    if (isTypeahead(e)) {
      if (focusMenuRowByLetter(e.currentTarget, e.key)) e.preventDefault();
      return;
    }
    const move = menuMove(e.key, getComputedStyle(e.currentTarget).direction === "rtl");
    if (!move) return;
    e.preventDefault();
    if (move !== "in" && move !== "out") return focusMenuRow(e.currentTarget, move);
    const at = Number((document.activeElement as HTMLElement | null)?.dataset.row);
    if (move === "in" && menuOpensSub(levels()[level]![at])) setOpen([...open().slice(0, level), { at, focus: true }]);
    else if (level === 0) merged.onStep?.(move === "in" ? 1 : -1);
    else if (move === "out") {
      panels[level - 1]?.querySelector<HTMLElement>(`[data-row="${open()[level - 1]!.at}"]`)?.focus();
      setOpen(open().slice(0, level - 1));
    }
  }

  function hover(e: MouseEvent, level: number) {
    const row = (e.target as Element).closest<HTMLElement>("[data-row]");
    if (!row) return;
    const at = Number(row.dataset.row);
    if (menuOpensSub(levels()[level]![at])) {
      if (open()[level]?.at !== at) setOpen([...open().slice(0, level), { at, focus: false }]);
    } else if (open().length > level) setOpen(open().slice(0, level));
  }

  // Every level is a menu on the body. Only the first is the component.
  function Panel(props: { level: number; "data-glim"?: string }) {
    const level = props.level;
    // Read loosely: a level that is closing can update once more before it goes.
    const host = () => {
      const o = open()[level - 1];
      return o && (levels()[level - 1]?.[o.at] as MenuItem | undefined);
    };
    onCleanup(() => (panels[level] = undefined));
    return (
      <Lift>
        <div
          data-glim={props["data-glim"]}
          ref={(el) => (panels[level] = el)}
          role="menu"
          id={level === 0 ? merged.id : host()?.subId}
          aria-label={level === 0 ? merged.label : host()?.label}
          class="glim-menu"
          style={px(level === 0 ? pos() : (subPos()[level - 1] ?? { left: 0, top: 0 }))}
          onKeyDown={(e) => keys(e, level)}
          onMouseOver={(e) => hover(e, level)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Rows entries={levels()[level] ?? []} openAt={open()[level]?.at} asking={asking()?.level === level ? asking()!.at : undefined} onPick={(i) => pick(level, i)} />
        </div>
      </Lift>
    );
  }

  return (
    <>
      <Panel level={0} data-glim="ContextMenu" />
      <Index each={levels().slice(1)}>{(_, i) => <Panel level={i + 1} />}</Index>
    </>
  );
}
