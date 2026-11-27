// The state of things at the top of an overview ("The overview cards" in the
// design language): one sentence with its mark, and under it only what waits
// for the person, each count with the action that takes care of it. A count of
// zero is never drawn, so with nothing waiting one calm line is left.

import type { ListRowAction } from "./listRow.ts";
import { MARKS, TOAST_MARKS, type Mark } from "./marks.ts";

export type StatusSummaryTone = "ok" | "warn" | "fail";

/** One thing that wants something from the person, such as two conflicts to review. */
export interface StatusNeed<G> {
  count: number;
  /** What is counted, read after the figure, such as "conflicts wait for your decision". */
  label: string;
  /** `fail` for something that went wrong, `warn`, the default, for something that waits. */
  tone?: "warn" | "fail";
  /** Where it is taken care of, such as Resolve, as a quiet button at the row's end. */
  action: ListRowAction<G>;
}

export interface StatusSummaryView<G> {
  tone: StatusSummaryTone;
  mark: Mark;
  needs: (StatusNeed<G> & { tone: "warn" | "fail" })[];
}

/**
 * What a status summary draws. The needs that count nothing drop out, and a
 * summary that says all is well while something still waits takes the
 * warning's mark, since a warning is never rounded up to all good.
 */
export function statusSummaryView<G>(tone: StatusSummaryTone, needs: readonly StatusNeed<G>[] = []): StatusSummaryView<G> {
  const waiting = needs.filter((n) => n.count > 0).map((n) => ({ ...n, tone: n.tone ?? ("warn" as const) }));
  const shown: StatusSummaryTone = tone === "ok" && waiting.length > 0 ? "warn" : tone;
  return { tone: shown, mark: shown === "ok" ? MARKS.check : TOAST_MARKS[shown], needs: waiting };
}
