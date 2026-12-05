// A column whose items the person reorders ("Reordering by dragging" in
// design-language.md): by dragging, armed by a long press on touch and by a
// press and move with a mouse, and from the keyboard with Alt and the up or
// down arrow. The list only reports the move; the app writes the new order and
// renders it, and the items then slide from where they were into their places.

import { announce } from "./announce.ts";
import { dropIndex, type DropRect } from "./dropIndex.ts";

export interface ReorderListOptions {
  /** The items that move, in their order on the page. */
  items: () => HTMLElement[];
  /** Hears the item's place and the place it goes to. */
  onMove: (from: number, to: number) => void;
  /** What a screen reader hears after a move from the keyboard, such as
   *  "General, place 2 of 5". */
  moved?: (from: number, to: number, count: number) => string;
  /** A mouse arms by holding still as a finger does, so a short click on an item stays a click. */
  hold?: boolean;
  /** Whether the held item goes into the one it is let go on rather than
   *  passing it, as an item goes into a group through its heading. The list
   *  holds still while the held item is over such a one. */
  takes?: (held: number, over: number) => boolean;
  /** Hears the held item's place and the place of the one it was let go on, where that one takes it. */
  onDrop?: (from: number, into: number) => void;
  /** Told once the held item has rested on one that takes it, so a folded group can open. */
  onRest?: (over: number) => void;
}

/** How long a finger rests before the list arms. Shorter reads as a tap held
 *  too long; longer and people let go before anything happens. */
export const REORDER_PRESS_MS = 450;

/** How long the held item rests on one that takes it before onRest hears of it. */
export const LIST_GROUP_REST_MS = 500;

/** A mouse arms the list once it has moved this far with the button down. */
const MOUSE_SLOP = 4;
/** A finger that moves this far before the press arms is scrolling. */
const TOUCH_SLOP = 8;
/** How long a list that ignored a move waits before it slides everything back. */
const UNANSWERED_MS = 120;

/** reorderStep is the place a key press moves an item by: -1 for Alt and the up
 *  arrow, 1 for Alt and the down arrow, and 0 for every other key. */
export function reorderStep(e: { key: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }): -1 | 0 | 1 {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return 0;
  if (e.key === "ArrowUp") return -1;
  if (e.key === "ArrowDown") return 1;
  return 0;
}

/** Whether a press arms by holding still rather than by moving. */
export function armsByHold(pointerType: string, hold: boolean): boolean {
  return pointerType !== "mouse" || hold;
}

/** The place of the item under `y` that takes the held one at `from`, if any. */
export function takerUnder(y: number, rows: readonly { top: number; bottom: number }[], from: number, takes: (held: number, over: number) => boolean): number | undefined {
  const at = rows.findIndex((r, i) => i !== from && y >= r.top && y < r.bottom && takes(from, i));
  return at < 0 ? undefined : at;
}

/** moveItem is `list` with the item at `from` taken out and put back at `to`. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const out = [...list];
  const [item] = out.splice(from, 1);
  if (item === undefined) return out;
  out.splice(Math.max(0, Math.min(to, out.length)), 0, item);
  return out;
}

const settleMs = () => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--drag-settle-dur").trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? (raw.endsWith("ms") ? n : n * 1000) : 0;
};

const box = (el: HTMLElement): DropRect => ({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });

/**
 * reorderList makes the items of `list` reorderable and returns the teardown.
 * The items have to be the list's own children, which is where the tremble of
 * `.glim-drag-armed` reaches.
 */
export function reorderList(list: HTMLElement, options: ReorderListOptions): () => void {
  let press: { id: number; touch: boolean; x: number; y: number; item: HTMLElement; timer?: ReturnType<typeof setTimeout> } | undefined;
  let drag: { item: HTMLElement; from: number; to: number; boxes: DropRect[]; gap: number; over?: HTMLElement; rest?: ReturnType<typeof setTimeout> } | undefined;
  let settling: (() => void) | undefined;
  let lastY = 0;

  // An item that takes the held one is marked while the held one is over it,
  // and told once it has rested there.
  const aim = (over: HTMLElement | undefined) => {
    if (!drag || over === drag.over) return;
    drag.over?.classList.remove("glim-drag-target");
    clearTimeout(drag.rest);
    drag.over = over;
    drag.item.classList.toggle("glim-drag-onto", !!over);
    if (!over) return;
    over.classList.add("glim-drag-target");
    drag.rest = setTimeout(() => {
      const at = options.items().indexOf(over);
      if (at >= 0) options.onRest?.(at);
    }, LIST_GROUP_REST_MS);
  };

  // Items that arrive or leave mid-drag, as when a folded group opens, are
  // measured again, and the pointer keeps its hold on the item.
  const remeasure = new MutationObserver(() => {
    if (!drag || !press) return;
    const all = options.items();
    const from = all.indexOf(drag.item);
    if (from < 0) return;
    const was = drag.boxes[drag.from]!.top;
    drag.boxes = all.map(box);
    drag.from = from;
    press.y += drag.boxes[from]!.top - was;
    follow(lastY);
  });

  const swallowClick = () => {
    const stop = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    list.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => list.removeEventListener("click", stop, { capture: true }), 0);
  };

  const arm = () => {
    if (!press) return;
    const all = options.items();
    const from = all.indexOf(press.item);
    if (from < 0) return;
    settling?.();
    const boxes = all.map(box);
    const first = boxes[0];
    const second = boxes[1];
    const gap = first && second ? Math.max(0, second.top - first.top - first.height) : 0;
    drag = { item: press.item, from, to: from, boxes, gap };
    remeasure.observe(list, { childList: true });
    addEventListener("keydown", escape, true);
    list.classList.add("glim-drag-armed");
    press.item.classList.add("glim-drag-lift");
    press.item.setAttribute("aria-grabbed", "true");
    try {
      press.item.setPointerCapture(press.id);
    } catch {
      // The pointer was already released.
    }
  };

  const follow = (clientY: number) => {
    if (!drag || !press) return;
    lastY = clientY;
    const { boxes, from, item, gap } = drag;
    const at = boxes[from]!;
    const top = boxes[0]!.top;
    const last = boxes[boxes.length - 1]!;
    // The item stays inside the area the items cover, so a drag never grows a scrollbar.
    const dy = Math.max(top - at.top, Math.min(clientY - press.y, last.top + last.height - at.top - at.height));
    item.style.translate = `0 ${dy}px`;
    const takes = options.takes;
    if (takes) {
      const all = options.items();
      const over = takerUnder(clientY, all.map((el) => el.getBoundingClientRect()), from, takes);
      aim(over === undefined ? undefined : all[over]);
      if (over !== undefined) return;
    }
    const others = boxes.filter((_, i) => i !== from);
    const to = dropIndex({ ...at, top: at.top + dy }, at, others, { axis: "y" });
    drag.to = to;
    const step = at.height + gap;
    options.items().forEach((el, i) => {
      if (el === item) return;
      const shift = from < to && i > from && i <= to ? -step : to < from && i >= to && i < from ? step : 0;
      el.classList.add("glim-drag-shift");
      el.style.translate = shift ? `0 ${shift}px` : "";
    });
  };

  // Where every item is drawn now, so the slide can start there once the app
  // has rendered the new order, whether it answered or not.
  const commit = (from: number, to: number, held: HTMLElement) => {
    const keyboard = !drag;
    const before = new Map(options.items().map((el) => [el, el.offsetTop + (parseFloat(el.style.translate.split(" ")[1] ?? "") || 0)]));
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The callback runs after the app's render and before the next paint, so
    // the new order never shows for a frame at its new places.
    const observer = new MutationObserver(() => slide());
    const slide = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      clearTimeout(timer);
      const all = options.items();
      for (const el of all) {
        el.classList.remove("glim-drag-shift", "glim-drag-settle");
        el.style.translate = `0 ${(before.get(el) ?? el.offsetTop) - el.offsetTop}px`;
      }
      void list.offsetHeight;
      for (const el of all) {
        el.classList.add(el === held ? "glim-drag-settle" : "glim-drag-shift");
        el.style.translate = "";
      }
      held.classList.remove("glim-drag-lift");
      held.removeAttribute("aria-grabbed");
      // A list that moves its nodes can take the focus with them.
      if (keyboard && held.isConnected && document.activeElement !== held) held.focus();
      const clear = () => {
        clearTimeout(end);
        settling = undefined;
        for (const el of options.items()) el.classList.remove("glim-drag-shift", "glim-drag-settle");
      };
      const end = setTimeout(clear, settleMs() + 20);
      settling = clear;
    };
    observer.observe(list, { childList: true });
    timer = setTimeout(slide, UNANSWERED_MS);
    aim(undefined);
    remeasure.disconnect();
    list.classList.remove("glim-drag-armed");
    removeEventListener("keydown", escape, true);
    drag = undefined;
    if (from !== to) options.onMove(from, to);
    else slide();
  };

  // A mouse that drags rarely leaves the focus in the list, so Escape is heard
  // on the whole window while something is carried.
  const escape = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !drag) return;
    e.preventDefault();
    e.stopPropagation();
    cancel();
  };

  const cancelPress = () => {
    if (press?.timer) clearTimeout(press.timer);
    press = undefined;
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0 || drag) return;
    const item = options.items().find((el) => el.contains(e.target as Node));
    if (!item) return;
    const touch = armsByHold(e.pointerType, !!options.hold);
    press = { id: e.pointerId, touch, x: e.clientX, y: e.clientY, item };
    if (touch) press.timer = setTimeout(arm, REORDER_PRESS_MS);
  };
  const move = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    if (drag) {
      follow(e.clientY);
      return;
    }
    const far = Math.hypot(e.clientX - press.x, e.clientY - press.y);
    if (press.touch && far > TOUCH_SLOP) cancelPress();
    else if (!press.touch && far > MOUSE_SLOP) {
      arm();
      follow(e.clientY);
    }
  };
  const up = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    const held = drag;
    cancelPress();
    if (!held) return;
    swallowClick();
    const into = held.over ? options.items().indexOf(held.over) : -1;
    if (into < 0) {
      commit(held.from, held.to, held.item);
      return;
    }
    commit(held.from, held.from, held.item);
    options.onDrop?.(held.from, into);
  };
  const cancel = () => {
    const held = drag;
    cancelPress();
    if (held) commit(held.from, held.from, held.item);
  };
  const key = (e: KeyboardEvent) => {
    if (drag) return;
    const by = reorderStep(e);
    if (!by) return;
    const all = options.items();
    const from = all.findIndex((el) => el.contains(e.target as Node));
    const item = all[from];
    if (!item) return;
    e.preventDefault();
    const to = from + by;
    if (to < 0 || to >= all.length) return;
    settling?.();
    // Worded before the move, while the place still names the item that moves.
    const said = options.moved?.(from, to, all.length);
    commit(from, to, item);
    if (said) announce(said);
  };
  // A finger that has armed the list moves the item, not the page.
  const touchMove = (e: TouchEvent) => {
    if (drag) e.preventDefault();
  };
  // A link would otherwise start the browser's own drag of its address.
  const nativeDrag = (e: DragEvent) => {
    if (options.items().some((el) => el.contains(e.target as Node))) e.preventDefault();
  };
  const menu = (e: Event) => {
    if (drag || press?.touch) e.preventDefault();
  };

  list.addEventListener("pointerdown", down);
  list.addEventListener("pointermove", move);
  list.addEventListener("pointerup", up);
  list.addEventListener("pointercancel", cancel);
  list.addEventListener("keydown", key);
  list.addEventListener("touchmove", touchMove, { passive: false });
  list.addEventListener("dragstart", nativeDrag);
  list.addEventListener("contextmenu", menu);
  return () => {
    cancelPress();
    settling?.();
    aim(undefined);
    remeasure.disconnect();
    drag = undefined;
    removeEventListener("keydown", escape, true);
    list.classList.remove("glim-drag-armed");
    for (const el of options.items()) {
      el.classList.remove("glim-drag-lift", "glim-drag-shift", "glim-drag-settle", "glim-drag-target", "glim-drag-onto");
      el.removeAttribute("aria-grabbed");
      el.style.translate = "";
    }
    list.removeEventListener("pointerdown", down);
    list.removeEventListener("pointermove", move);
    list.removeEventListener("pointerup", up);
    list.removeEventListener("pointercancel", cancel);
    list.removeEventListener("keydown", key);
    list.removeEventListener("touchmove", touchMove);
    list.removeEventListener("dragstart", nativeDrag);
    list.removeEventListener("contextmenu", menu);
  };
}
