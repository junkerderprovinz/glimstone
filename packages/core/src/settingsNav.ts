// The navigation of a settings area (docs/design-language.md, "The settings
// navigation"), in a column of its own beside the page. Without cards its
// pages are light rows in titled groups, each a row of the rail, so a chosen
// page is marked the way a chosen destination is. With cards they are one
// column of tiles in the person's own order.

import { hueVars } from "./appearance.ts";
import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { fill } from "./fortressText.ts";

export interface SettingsNavText {
  /** What a screen reader hears after a page is moved from the keyboard, such
   *  as "Look, place 2 of 5". */
  moved: (page: string, index: number, count: number) => string;
  /** The words of the button an app offers to put the pages back in its order. */
  resetOrder: string;
}

/** The words of a SettingsNav from a language's table, its places in that language's digits. */
export function settingsNavText(w: ComponentWords["settingsNav"], lang: string): SettingsNavText {
  return {
    moved: (page, index, count) => fill(w.moved, { page, index: index.toLocaleString(lang), count: count.toLocaleString(lang) }),
    resetOrder: w.resetOrder,
  };
}

export const SETTINGS_NAV_TEXT: SettingsNavText = settingsNavText(en.settingsNav, "en");

export interface SettingsNavRowView<Item> {
  item: Item;
  className: string;
  /** The row's rainbow position, counted across the groups. */
  style: Record<string, string>;
  active: boolean;
}

export interface SettingsNavView<Item> {
  /** No page is chosen, so on a phone the list itself is showing. */
  root: boolean;
  groups: { title: string; rows: SettingsNavRowView<Item>[] }[];
}

/** settingsNavRow is the row at `rank`, its place among all the list's rows. */
export function settingsNavRow(rank: number, active: boolean): { className: string; style: Record<string, string> } {
  return {
    className: `glim-nav-row glim-settings-row glim-hue glim-hue-icon${active ? " glim-active" : ""}`,
    style: hueVars(rank),
  };
}

export function settingsNavView<Item extends { id: string }>(groups: readonly { title: string; items: readonly Item[] }[], value: string | null | undefined): SettingsNavView<Item> {
  let rank = 0;
  return {
    root: value == null,
    groups: groups.map((g) => ({
      title: g.title,
      rows: g.items.map((item) => {
        const active = item.id === value;
        return { item, ...settingsNavRow(rank++, active), active };
      }),
    })),
  };
}

export interface SettingsNavTilesView<Item> {
  /** No page is chosen, so on a phone the column itself is showing. */
  root: boolean;
  tiles: SettingsNavRowView<Item>[];
}

/** settingsNavTile is the tile at `rank`, its place in the column. */
export function settingsNavTile(rank: number, active: boolean): { className: string; style: Record<string, string> } {
  return {
    className: `glim-sel-tile glim-settings-tile glim-hue glim-hue-icon${active ? " glim-active" : ""}`,
    style: hueVars(rank),
  };
}

/**
 * settingsNavOrder is every page's id in the person's order. A page the stored
 * order does not know yet goes in after the page before it in the app's own
 * list, so a new page turns up where the app put it rather than at the end,
 * and an id the app does not have is dropped.
 */
export function settingsNavOrder(groups: readonly { items: readonly { id: string }[] }[], order?: readonly string[] | null): string[] {
  const own = groups.flatMap((g) => g.items.map((item) => item.id));
  const known = new Set(own);
  const out = [...new Set(order ?? [])].filter((id) => known.has(id));
  const placed = new Set(out);
  own.forEach((id, i) => {
    if (placed.has(id)) return;
    const before = own.slice(0, i).reverse().find((b) => placed.has(b));
    out.splice(before === undefined ? 0 : out.indexOf(before) + 1, 0, id);
    placed.add(id);
  });
  return out;
}

/** settingsNavReordered tells whether the person's order differs from the app's,
 *  so a "Reset tile order" button is only offered when it would change something. */
export function settingsNavReordered(groups: readonly { items: readonly { id: string }[] }[], order?: readonly string[] | null): boolean {
  const own = groups.flatMap((g) => g.items.map((item) => item.id));
  return settingsNavOrder(groups, order).some((id, i) => id !== own[i]);
}

export function settingsNavTilesView<Item extends { id: string }>(
  groups: readonly { items: readonly Item[] }[],
  value: string | null | undefined,
  order?: readonly string[] | null,
): SettingsNavTilesView<Item> {
  const byId = new Map(groups.flatMap((g) => g.items.map((item) => [item.id, item] as const)));
  return {
    root: value == null,
    tiles: settingsNavOrder(groups, order).map((id, rank) => {
      const item = byId.get(id)!;
      const active = id === value;
      return { item, ...settingsNavTile(rank, active), active };
    }),
  };
}

/** opensInApp tells a plain click, which the app answers itself, from one that
 *  asks the browser for a new tab or window. */
export function opensInApp(e: { button: number; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }): boolean {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
