// The navigation of a settings area (docs/design-language.md, "The settings
// navigation"): its pages as light rows in titled groups, in a column of its
// own beside the page. Each row is a row of the rail, so a chosen page is
// marked the way a chosen destination is, with no rule of its own.

import { hueVars } from "./appearance.ts";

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

/** opensInApp tells a plain click, which the app answers itself, from one that
 *  asks the browser for a new tab or window. */
export function opensInApp(e: { button: number; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }): boolean {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
