// A list group ("List groups" in design-language.md): a heading in a list that
// gathers the items below it, folds them away, says how they stand and starts
// them together. The app knows what its items are and how each one stands;
// the group only counts.

import { en } from "./componentLocales/en.ts";
import { moveItem } from "./reorderList.ts";
import type { ComponentWords } from "./componentWords.ts";
import { fill } from "./fortressText.ts";

/** How one item of a group stands, as the app reads it: running now, failed on its last run, fine on its last run, or neither. */
export type ListItemState = "running" | "failed" | "fine" | "idle";

/** How a group's items stand together, and how many of them are fine. */
export interface GroupState {
  state: "empty" | "running" | "failed" | "fine";
  fine: number;
  total: number;
}

export interface ListGroupText {
  /** What the fold button says: what a press does to the named group. */
  fold: (group: string, folded: boolean) => string;
  /** The line under the group's name. */
  state: (s: GroupState) => string;
}

/** The words of a ListGroupHead from a language's table, its counts in that language's digits. */
export function listGroupText(w: ComponentWords["listGroup"], lang: string): ListGroupText {
  return {
    fold: (group, folded) => fill(folded ? w.unfold : w.fold, { group }),
    state: (s) => (s.state === "empty" ? w.empty : fill(w[s.state], { fine: s.fine.toLocaleString(lang), total: s.total.toLocaleString(lang) })),
  };
}

export const LIST_GROUP_TEXT: ListGroupText = listGroupText(en.listGroup, "en");

/** A running item outweighs a failed one, since the run it belongs to is not over. */
export function groupState(items: readonly ListItemState[]): GroupState {
  const fine = items.filter((s) => s === "fine").length;
  const total = items.length;
  if (total === 0) return { state: "empty", fine, total };
  if (items.includes("running")) return { state: "running", fine, total };
  if (items.includes("failed")) return { state: "failed", fine, total };
  return { state: "fine", fine, total };
}

/** One row of a grouped list: a group's heading or an item. */
export type ListGroupRow = { kind: "head"; group: string } | { kind: "item"; id: string };

/** Where an item stands after a drop: in a group, or in none for "". */
export interface ListGroupPlace {
  id: string;
  group: string;
}

/**
 * The rows a grouped list draws and a drag moves among: the items in no group
 * or in one that is gone first, then each group's heading and its items. A
 * folded group shows its heading alone. With `loose` the first items stand
 * under a heading of their own, whose group is "".
 */
export function groupRows(
  items: readonly { id: string; group?: string }[],
  groups: readonly { id: string }[],
  folded: ReadonlySet<string>,
  { loose = false }: { loose?: boolean } = {},
): ListGroupRow[] {
  const known = new Set(groups.map((g) => g.id));
  return [
    ...(loose ? [{ kind: "head", group: "" } as const] : []),
    ...items.filter((i) => !i.group || !known.has(i.group)).map((i): ListGroupRow => ({ kind: "item", id: i.id })),
    ...groups.flatMap((g): ListGroupRow[] => [
      { kind: "head", group: g.id },
      ...(folded.has(g.id) ? [] : items.filter((i) => i.group === g.id).map((i): ListGroupRow => ({ kind: "item", id: i.id }))),
    ]),
  ];
}

/**
 * Every item's group after a drop: the heading it stands below, or none above
 * the first one. A folded group keeps its items, after any that were put
 * under its heading.
 */
export function placeRows(
  rows: readonly ListGroupRow[],
  items: readonly { id: string; group?: string }[],
  groups: readonly { id: string }[],
  folded: ReadonlySet<string>,
): ListGroupPlace[] {
  const placed: ListGroupPlace[] = [];
  let group = "";
  let hidden: ListGroupPlace[] = [];
  for (const row of rows) {
    if (row.kind === "item") {
      placed.push({ id: row.id, group });
      continue;
    }
    placed.push(...hidden);
    group = row.group;
    hidden = folded.has(group) && groups.some((g) => g.id === group) ? items.filter((i) => i.group === group).map((i) => ({ id: i.id, group })) : [];
  }
  placed.push(...hidden);
  return placed;
}

const groupAbove = (rows: readonly ListGroupRow[], at: number): string => {
  for (let i = at; i >= 0; i--) {
    const row = rows[i]!;
    if (row.kind === "head") return row.group;
  }
  return "";
};

/** The rows with the item let go on a group's heading moved to the top of that group. An item already in the group stays where it is. */
export function dropIntoGroup(rows: readonly ListGroupRow[], id: string, group: string): ListGroupRow[] {
  const at = rows.findIndex((r) => r.kind === "item" && r.id === id);
  if (at < 0 || groupAbove(rows, at) === group) return [...rows];
  const rest = rows.filter((_, i) => i !== at);
  const head = rest.findIndex((r) => r.kind === "head" && r.group === group);
  if (head < 0) return [...rows];
  rest.splice(head + 1, 0, rows[at]!);
  return rest;
}

/** The groups in the order their headings stand in the rows. */
export function groupOrder<G extends { id: string }>(rows: readonly ListGroupRow[], groups: readonly G[]): G[] {
  const at = (g: G) => {
    const i = rows.findIndex((r) => r.kind === "head" && r.group === g.id);
    return i < 0 ? rows.length : i;
  };
  return [...groups].sort((a, b) => at(a) - at(b));
}

/**
 * Where every item stands and the groups' order after a row moves from one
 * place to another, as reorderList's onMove reports it. A heading takes its
 * items along; an item joins the group whose heading it lands below.
 */
export function moveRows<G extends { id: string }>(
  rows: readonly ListGroupRow[],
  from: number,
  to: number,
  items: readonly { id: string; group?: string }[],
  groups: readonly G[],
  folded: ReadonlySet<string>,
): { places: ListGroupPlace[]; groups: G[] } {
  const moved = moveItem(rows, from, to);
  if (rows[from]?.kind !== "head") return { places: placeRows(moved, items, groups, folded), groups: [...groups] };
  const order = groupOrder(moved, groups);
  const open = new Set<string>();
  const loose = rows[0]?.kind === "head" && rows[0].group === "";
  return { places: placeRows(groupRows(items, order, open, { loose }), items, order, open), groups: order };
}

/** Where every item stands after the item at `from` is let go on the heading at `into`, as reorderList's onDrop reports it. */
export function dropRows(
  rows: readonly ListGroupRow[],
  from: number,
  into: number,
  items: readonly { id: string; group?: string }[],
  groups: readonly { id: string }[],
  folded: ReadonlySet<string>,
): ListGroupPlace[] {
  const item = rows[from];
  const head = rows[into];
  if (item?.kind !== "item" || head?.kind !== "head") return placeRows(rows, items, groups, folded);
  return placeRows(dropIntoGroup(rows, item.id, head.group), items, groups, folded);
}
