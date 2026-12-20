<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { MenuEntry as CoreMenuEntry, MenuHead as CoreMenuHead, MenuItem as CoreMenuItem } from "@glimstone/core";

  export type MenuEntry = CoreMenuEntry<Snippet>;
  export type MenuItem = CoreMenuItem<Snippet>;
  export type MenuHead = CoreMenuHead<Snippet>;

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
</script>

<script lang="ts">
  import { onMount, untrack } from "svelte";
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
    menuRowView,
    placeMenu,
    placeSubmenu,
    returnFocus,
    watchArmed,
  } from "@glimstone/core";
  import { lift } from "./lift.js";
  import MenuRows from "./MenuRows.svelte";

  // A menu at a point: a right-click on a row, the More button of a list, or a
  // menu of the bar. Mount it to open it and unmount it on onClose. The model,
  // the placing and the keys come from menu.ts in the core.
  //
  // A submenu opens beside its row as a menu of its own on the body, and a
  // submenu's row can open one in turn. A checkbox item leaves the menu open,
  // so several can be ticked in a row; the caller flips `checked` and the row
  // follows. A row with `ask` asks in place on its first press, as a
  // ConfirmButton does, and runs on the second.
  let { x, y, items, above = false, end = false, label, id, opener, onClose, onStep, fromEnd = false }: ContextMenuProps = $props();

  const panels = $state<(HTMLElement | null)[]>([]);
  const asker = focusedAsker();
  let pos = $state.raw(untrack(() => ({ left: x, top: y })));
  // The open row of each level, the first menu's first.
  let open = $state.raw<{ at: number; focus: boolean }[]>([]);
  let subPos = $state.raw<{ left: number; top: number }[]>([]);
  let asking = $state.raw<{ level: number; at: number } | null>(null);
  const placed: string[] = [];

  const viewport = () => ({ width: innerWidth, height: innerHeight });
  const px = (at: { left: number; top: number }) => `left: ${at.left}px; top: ${at.top}px`;

  const levels = $derived(menuLevels(items, open.map((o) => o.at)));
  const hostOf = (level: number) => {
    const o = open[level - 1];
    return o && (levels[level - 1]?.[o.at] as MenuItem | undefined);
  };

  // Focus goes back only on a way out somebody chose; a click elsewhere keeps
  // the focus it gave. The opener is read first, since closing unmounts the
  // menu and the caller may forget it.
  function finish(handBack: boolean) {
    const back = opener ?? asker;
    onClose();
    if (handBack) returnFocus(back);
  }

  $effect(() => {
    const menu = panels[0];
    if (menu) pos = placeMenu(x, y, { width: menu.offsetWidth, height: menu.offsetHeight }, viewport(), above, end, getComputedStyle(menu).direction === "rtl");
  });

  onMount(() => {
    const release = claimMenu(finish);
    const outside = closeMenuOutside(
      () => [...panels, opener],
      () => finish(false),
    );
    const first = panels[0];
    if (first && fromEnd) focusMenuRow(first, "last");
    else if (first) focusFirstMenuRow(first);
    return () => {
      release();
      outside();
    };
  });

  // Only the deepest level can be new: opening goes one level at a time, and
  // a level that stays where it was keeps its place and its focus.
  $effect(() => {
    const path = open;
    const depth = levels.length - 1;
    const key = path.slice(0, depth).map((o) => o.at).join("/");
    const row = depth > 0 ? panels[depth - 1]?.querySelector(`[data-row="${path[depth - 1]!.at}"]`) : null;
    const el = panels[depth];
    untrack(() => {
      placed.length = depth;
      if (depth === 0 || placed[depth - 1] === key || !row || !el) return;
      placed[depth - 1] = key;
      const rtl = getComputedStyle(panels[0]!).direction === "rtl";
      subPos = [...subPos.slice(0, depth - 1), placeSubmenu(row.getBoundingClientRect(), { width: el.offsetWidth, height: el.offsetHeight }, viewport(), rtl)];
      if (path[depth - 1]!.focus) focusFirstMenuRow(el);
    });
  });

  $effect(() => {
    const ask = asking;
    if (!ask) return;
    return untrack(() => {
      const row = panels[ask.level]?.querySelector<HTMLElement>(`[data-row="${ask.at}"]`);
      if (!row) return;
      row.focus();
      return watchArmed(row, () => (asking = null));
    });
  });

  function pick(level: number, at: number) {
    const entry = levels[level]![at]!;
    if (entry === "-") return;
    if (isMenuHead(entry)) {
      finish(true);
      entry.edit?.onSelect();
      return;
    }
    if (menuOpensSub(entry)) {
      open = [...open.slice(0, level), { at, focus: true }];
      return;
    }
    if (menuRowView(entry).staysOpen) {
      entry.onSelect?.();
      return;
    }
    if (entry.ask && (asking?.level !== level || asking.at !== at)) {
      asking = { level, at };
      return;
    }
    finish(true);
    entry.onSelect?.();
  }

  function keys(e: KeyboardEvent, level: number) {
    if (e.key === "Tab") return finish(false);
    const panel = e.currentTarget as HTMLElement;
    if (isTypeahead(e)) {
      if (focusMenuRowByLetter(panel, e.key)) e.preventDefault();
      return;
    }
    const move = menuMove(e.key, getComputedStyle(panel).direction === "rtl");
    if (!move) return;
    e.preventDefault();
    if (move !== "in" && move !== "out") return focusMenuRow(panel, move);
    const at = Number((document.activeElement as HTMLElement | null)?.dataset.row);
    if (move === "in" && menuOpensSub(levels[level]![at])) open = [...open.slice(0, level), { at, focus: true }];
    else if (level === 0) onStep?.(move === "in" ? 1 : -1);
    else if (move === "out") {
      panels[level - 1]?.querySelector<HTMLElement>(`[data-row="${open[level - 1]!.at}"]`)?.focus();
      open = open.slice(0, level - 1);
    }
  }

  function hover(e: MouseEvent, level: number) {
    const row = (e.target as Element).closest<HTMLElement>("[data-row]");
    if (!row) return;
    const at = Number(row.dataset.row);
    if (menuOpensSub(levels[level]![at])) {
      if (open[level]?.at !== at) open = [...open.slice(0, level), { at, focus: false }];
    } else if (open.length > level) open = open.slice(0, level);
  }
</script>

<!-- Every menu is lifted to the body and stands alone in its block, so it is
     the only node Svelte removes for it. Only the first is the component. -->
{#snippet first()}
  <!-- svelte-ignore a11y_interactive_supports_focus, a11y_mouse_events_have_key_events -->
  <div
    {@attach lift}
    data-glim="ContextMenu"
    bind:this={panels[0]}
    role="menu"
    {id}
    aria-label={label}
    class="glim-menu"
    style={px(pos)}
    onkeydown={(e) => keys(e, 0)}
    onmouseover={(e) => hover(e, 0)}
    oncontextmenu={(e) => e.preventDefault()}
  >
    <MenuRows entries={levels[0]!} openAt={open[0]?.at} asking={asking?.level === 0 ? asking.at : undefined} onPick={(i) => pick(0, i)} />
  </div>
{/snippet}
{@render first()}
{#each levels.slice(1) as entries, i (i)}
  {@const level = i + 1}
  <!-- svelte-ignore a11y_interactive_supports_focus, a11y_mouse_events_have_key_events -->
  <div
    {@attach lift}
    bind:this={panels[level]}
    role="menu"
    id={hostOf(level)?.subId}
    aria-label={hostOf(level)?.label}
    class="glim-menu"
    style={px(subPos[i] ?? { left: 0, top: 0 })}
    onkeydown={(e) => keys(e, level)}
    onmouseover={(e) => hover(e, level)}
    oncontextmenu={(e) => e.preventDefault()}
  >
    <MenuRows {entries} openAt={open[level]?.at} asking={asking?.level === level ? asking.at : undefined} onPick={(row) => pick(level, row)} />
  </div>
{/each}
