import { createEffect, createMemo, createUniqueId, For, onCleanup, onMount, Show, splitProps, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { moveItem, opensInApp, reorderList, SETTINGS_NAV_TEXT, settingsNavOrder, settingsNavRow, settingsNavTile, watchSettingsNavRoom, type SettingsNavText } from "@glimstone/core";
import { useLayout } from "./engines.ts";
import { IconBack, IconForward } from "./glyphs.tsx";
import { css } from "./style.ts";

// The pages of a settings area in a column of its own, and the page beside it:
// with cards a column of tiles in the person's order, without them a light list
// in titled groups. Below 36rem of its own width it becomes a phone's two
// steps, the pages and then a page with a back link to them. The other props
// of a <div> go to the root.

export interface SettingsNavItem {
  /** Stable id, handed back by onChange. */
  id: string;
  label: string;
  /** The page's glyph, muted until the row is chosen or under the pointer. A
   *  function that draws it, as on a Selector's item, so one list of groups can
   *  stand in two places. */
  glyph?: () => JSX.Element;
  /** The page's own address, so a modified click opens it beside the current one.
   *  Without one the row is a button. */
  href?: string;
}

export interface SettingsNavGroup {
  /** A short name in sentence case, such as "Sync". */
  title: string;
  items: SettingsNavItem[];
}

export interface SettingsNavProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
  groups: SettingsNavGroup[];
  /** The page that is showing. Without one a phone shows the list itself. */
  value: string | null;
  /** Called with the page a row opens, and with null from the back link. Left
   *  out, a row with an href is a plain link for the app's router. */
  onChange?: (id: string | null) => void;
  /** The area's name, such as "Settings": the list's accessible name and the
   *  back link's words. */
  label: string;
  /** Where the back link leads, the list's own address. Without one it is a button. */
  backHref?: string;
  /** The person's order of the pages as ids, which the tiles follow with cards.
   *  Without one they stand in the order of the groups. */
  order?: readonly string[] | null;
  /** Hears the whole new order once a tile is dragged or moved with Alt and an
   *  arrow key. Without it, and always without cards, nothing moves. */
  onReorder?: (order: string[]) => void;
  /** The words the component brings along, in the app's language. */
  text?: Partial<SettingsNavText>;
  /** The page that is showing. */
  children?: JSX.Element;
}

export function SettingsNav(all: SettingsNavProps) {
  const [props, rest] = splitProps(all, ["groups", "value", "onChange", "label", "backHref", "order", "onReorder", "text", "children", "class"]);
  const id = createUniqueId();
  const [layout] = useLayout();
  const cards = () => layout() !== "flat";
  const reorder = () => cards() && !!props.onReorder;
  // Each group's first rank, so a row keeps its rainbow position across the
  // groups. The rows themselves follow the groups as given, so a choice
  // restyles them in place and the focus stays on the row that was pressed.
  const starts = createMemo(() => {
    const at: number[] = [];
    let rank = 0;
    for (const g of props.groups) {
      at.push(rank);
      rank += g.items.length;
    }
    return at;
  });
  // The app's own items in the person's order, so a move carries each tile's
  // node along instead of drawing it again.
  const ordered = createMemo(() => {
    const byId = new Map(props.groups.flatMap((g) => g.items.map((item) => [item.id, item] as const)));
    return settingsNavOrder(props.groups, props.order).map((page) => byId.get(page)!);
  });
  let nav: HTMLElement | undefined;
  createEffect(() => {
    if (!reorder() || !nav) return;
    const list = nav;
    onCleanup(
      reorderList(list, {
        items: () => [...list.children] as HTMLElement[],
        onMove: (from, to) => props.onReorder?.(moveItem(ordered().map((item) => item.id), from, to)),
        moved: (from, to, count) => ({ ...SETTINGS_NAV_TEXT, ...props.text }).moved(ordered()[from]?.label ?? "", to + 1, count),
      }),
    );
  });
  onMount(() => {
    if (nav) onCleanup(watchSettingsNavRoom(nav));
  });
  const open = (next: string | null, link: boolean) => (e: MouseEvent) => {
    if (!props.onChange || (link && !opensInApp(e))) return;
    e.preventDefault();
    if (next !== props.value) props.onChange(next);
  };
  const page = (item: SettingsNavItem, look: () => { className: string; style: Record<string, string> }, name: JSX.Element) => (
    <Dynamic
      component={item.href ? "a" : "button"}
      href={item.href}
      type={item.href ? undefined : "button"}
      class={look().className}
      style={css(look().style)}
      aria-current={item.id === props.value ? "page" : undefined}
      aria-keyshortcuts={reorder() ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
      onClick={open(item.id, !!item.href)}
    >
      {item.glyph?.()}
      {name}
      <span class="glim-settings-chevron" aria-hidden="true">
        <IconForward />
      </span>
    </Dynamic>
  );
  return (
    <div data-glim="SettingsNav" {...rest} data-root={props.value == null ? "" : undefined} class={`glim-settings ${props.class ?? ""}`.trim()}>
      <nav
        ref={nav}
        class="glim-settings-nav"
        classList={{ "glim-settings-tiles": cards(), "glim-settings-tiles--reorder": reorder() }}
        aria-label={props.label}
      >
        <Show
          when={cards()}
          fallback={
            <For each={props.groups}>
              {(g, i) => (
                <div class="glim-settings-group" role="group" aria-labelledby={`${id}-${i()}`}>
                  <div id={`${id}-${i()}`} class="glim-settings-group-title">
                    {g.title}
                  </div>
                  <For each={g.items}>
                    {(item, j) => page(item, () => settingsNavRow(starts()[i()]! + j(), item.id === props.value), <span class="glim-nav-label">{item.label}</span>)}
                  </For>
                </div>
              )}
            </For>
          }
        >
          <For each={ordered()}>
            {(item, rank) => page(item, () => settingsNavTile(rank(), item.id === props.value), <span class="glim-sel-tile-label">{item.label}</span>)}
          </For>
        </Show>
      </nav>
      <div class="glim-settings-page">
        <Dynamic
          component={props.backHref ? "a" : "button"}
          href={props.backHref}
          type={props.backHref ? undefined : "button"}
          class="glim-settings-back"
          onClick={open(null, !!props.backHref)}
        >
          <IconBack />
          <span>{props.label}</span>
        </Dynamic>
        {props.children}
      </div>
    </div>
  );
}
