// The state of things at the top of an overview ("The overview cards" in the
// design language): one sentence with its mark, and beside or under it only
// what waits for the person, each count with the action that takes care of
// it. A count of zero is never drawn, so with nothing waiting one calm line is
// left, or in the tiles look the few tiles the app says are in order.

import type { ListRowAction } from "./listRow.ts";
import { MARKS, TOAST_MARKS, type Mark } from "./marks.ts";

export type StatusSummaryTone = "ok" | "warn" | "fail";

/** One thing that wants something from the person, such as two conflicts to review. */
export interface StatusNeed<G> {
  count: number;
  /** What is counted, read after the figure, such as "conflicts wait for your decision". */
  label: string;
  /** `fail` for something that went wrong, `warn`, the default, for something that waits, `info` for a note to look at. */
  tone?: "warn" | "fail" | "info";
  /** Where it is taken care of, such as Resolve, as a quiet button at the row's end. */
  action: ListRowAction<G>;
}

/** A tile the tiles look shows while nothing waits, such as how many jobs are in order or when the last run ended. */
export interface StatusTile<G> {
  /** The large figure: a count, or text in its place such as a time. */
  figure: number | string;
  label: string;
  /** `ok` in green, or `neutral`, the default, in the text colour. */
  tone?: "ok" | "neutral";
  /** Where the tile leads. A tile without one is not a button. */
  action?: ListRowAction<G>;
  /** The quiet line under the label of a tile that leads nowhere. */
  note?: string;
}

export type StatusTileTone = "fail" | "warn" | "info" | "ok" | "neutral";

export interface StatusSummaryView<G> {
  tone: StatusSummaryTone;
  mark: Mark;
  needs: (StatusNeed<G> & { tone: "warn" | "fail" | "info" })[];
  /** What the tiles look draws: a tile per need, or the calm tiles while nothing waits. */
  tiles: { figure: number | string; label: string; tone: StatusTileTone; action?: ListRowAction<G>; note?: string }[];
}

/**
 * What a status summary draws. The needs that count nothing drop out, and a
 * summary that says all is well while something still waits takes the
 * warning's mark, since a warning is never rounded up to all good.
 */
export function statusSummaryView<G>(tone: StatusSummaryTone, needs: readonly StatusNeed<G>[] = [], calm: readonly StatusTile<G>[] = []): StatusSummaryView<G> {
  const waiting = needs.filter((n) => n.count > 0).map((n) => ({ ...n, tone: n.tone ?? ("warn" as const) }));
  const shown: StatusSummaryTone = tone === "ok" && waiting.length > 0 ? "warn" : tone;
  const tiles = waiting.length
    ? waiting.map((n) => ({ figure: n.count, label: n.label, tone: n.tone, action: n.action }))
    : calm.map((t) => ({ ...t, tone: t.tone ?? ("neutral" as const) }));
  return { tone: shown, mark: shown === "ok" ? MARKS.check : TOAST_MARKS[shown], needs: waiting, tiles };
}
