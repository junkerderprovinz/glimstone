// The runs of a job or a backup without a framework ("Runs" in
// design-language.md): the strip of the last ten beside each item, the band
// that shows a month of them at a glance, and the history that lists them
// one day at a time. The app says how each run went; these only count,
// scale and group.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { fill, plural } from "./fortressText.ts";
import { intlHas } from "./intl.ts";

/** How a run went: fine, failed, done with a warning such as a conflict, or stopped by hand. */
export type RunMark = "ok" | "fail" | "warn" | "stopped";

/** A place in the strip, or `none` where the item has not run that often yet. */
export type StripMark = RunMark | "none";

/** How many runs a strip shows. */
export const RUN_STRIP_LENGTH = 10;

/** The strip's pills from the runs newest first, as a history lists them: the last ten, oldest on the left, padded with empty pills in front. */
export function runStripMarks(runs: readonly RunMark[]): StripMark[] {
  const shown = runs.slice(0, RUN_STRIP_LENGTH).reverse();
  return [...Array<StripMark>(RUN_STRIP_LENGTH - shown.length).fill("none"), ...shown];
}

/** What the legend names. Grey stopped runs are rare, so only a list with one of them names it. */
export function runLegendMarks(stopped: boolean): RunMark[] {
  return stopped ? ["ok", "fail", "warn", "stopped"] : ["ok", "fail", "warn"];
}

/** A run as the history lists it. */
export type RunState = RunMark | "running";

/** One thing a run did, such as "3 copied", with `warn` for what wants a look, such as a conflict. */
export interface RunPart {
  text: string;
  warn?: boolean;
}

export interface RunEntry {
  id: string;
  /** The job or the backup it belongs to. */
  name: string;
  /** When it started, as an ISO time. */
  started: string;
  state: RunState;
  /** What it did. The figures that are zero stay out. */
  parts?: RunPart[];
  /** Why it did not get through, in place of the parts. */
  failure?: string;
  /** How long it took, worded by the app. */
  took?: string;
}

/** The runs of one day: how many there were and how many of them failed. */
export interface RunDayCount {
  /** The day as YYYY-MM-DD, local time. */
  day: string;
  runs: number;
  failed: number;
}

export type RunsWords = ComponentWords["runs"];

export interface RunsText {
  /** The legend's word for each kind of run. */
  marks: Record<RunMark, string>;
  /** The order of the strip, which the legend ends with. */
  order: string;
  /** The strip's name for a screen reader: its order and how many runs of each kind it holds. */
  strip(marks: readonly StripMark[]): string;
  window(runs: number, days: number): string;
  failedOf(count: number): string;
  /** When the latest run started, near days by name. */
  last(at: Date, now: Date): string;
  ran: string;
  failed: string;
  today: string;
  /** A date under the band. */
  short(day: Date): string;
  /** A column's tip: its day and how many runs it holds. */
  column(day: Date, runs: number, today: boolean): string;
  /** A day group's head: today, yesterday or the weekday, then the date. */
  day(day: Date, now: Date): { name: string; date: string };
  runs(count: number): string;
  nothingToday: string;
  clock(at: Date): string;
  unchanged: string;
  moreQuiet(count: number): string;
  allQuiet(count: number): string;
  show: string;
  hide: string;
  running: string;
  stopped: string;
}

/** A local day as YYYY-MM-DD. */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

// Counted by calendar days, so at 00:01 a run from 23:59 was yesterday.
function daysAgo(d: Date, now: Date): number {
  return Math.round((fromKey(dayKey(now)).getTime() - fromKey(dayKey(d)).getTime()) / 86_400_000);
}

/** The runs' words in a language, its dates and counts in that language's own form. */
export function runsText(w: RunsWords, lang: string): RunsText {
  const count = (n: number) => n.toLocaleString(lang);
  const date = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, o).format(d);
  const time = (d: Date) => date(d, { hour: "2-digit", minute: "2-digit" });
  const short = (d: Date) => date(d, { day: "numeric", month: "short" });
  const runs = (n: number) => plural(lang, w.runs, n);
  const weekday = (d: Date) => date(d, { weekday: "long" });
  return {
    marks: w.marks,
    order: w.order,
    strip(marks) {
      const counted = (["ok", "fail", "warn", "stopped"] as const)
        .map((m) => [m, marks.filter((x) => x === m).length] as const)
        .filter(([, n]) => n > 0)
        .map(([m, n]) => fill(w.tally, { count: count(n), mark: w.marks[m] }));
      return `${w.order}: ${counted.join(", ") || w.none}`;
    },
    window: (n, days) => fill(plural(lang, w.window, days), { runs: runs(n) }),
    failedOf: (n) => plural(lang, w.failedOf, n),
    last(at, now) {
      const ago = daysAgo(at, now);
      const day =
        ago <= 1 && intlHas("RelativeTimeFormat")
          ? new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(-ago, "day")
          : ago < 7
            ? weekday(at)
            : date(at, { day: "numeric", month: "long" });
      return fill(w.last, { day, time: time(at) });
    },
    ran: w.ran,
    failed: w.failed,
    today: w.today,
    short,
    column: (d, n, today) => `${today ? w.today : short(d)}, ${runs(n)}`,
    day(d, now) {
      const ago = daysAgo(d, now);
      const near = ago === 0 || ago === 1;
      const name = ago === 0 ? w.today : ago === 1 ? w.yesterday : weekday(d).charAt(0).toLocaleUpperCase(lang) + weekday(d).slice(1);
      return {
        name,
        date: date(d, {
          ...(near ? { weekday: "long" as const } : {}),
          day: "numeric",
          month: "long",
          ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" as const } : {}),
        }),
      };
    },
    runs,
    nothingToday: w.nothingToday,
    clock: (at) => fill(w.clock, { time: time(at) }),
    unchanged: w.unchanged,
    moreQuiet: (n) => plural(lang, w.moreQuiet, n),
    allQuiet: (n) => plural(lang, w.allQuiet, n),
    show: w.show,
    hide: w.hide,
    running: w.badges.running,
    stopped: w.badges.stopped,
  };
}

export const RUNS_TEXT: RunsText = runsText(en.runs, "en");

/** How tall the band's columns grow, in pixels. */
export const RUNS_BAND_HEIGHT = 88;

export interface RunsBandColumn {
  day: string;
  runs: number;
  /** The heights of the two bars in pixels, 0 for none. */
  fine: number;
  failed: number;
  today: boolean;
  tip: string;
  /** The date under the column, "" for none, and how it lines up with it. */
  label: string;
  align: "start" | "middle" | "end";
}

/**
 * The band over a window of days: the totals, and a column a day scaled
 * against the busiest one, since a fixed scale flattens either a quiet setup
 * or a busy one. A date stands under every seventh column, except close to the
 * end, where today's name needs the room.
 */
export function runsBandView(days: readonly RunDayCount[], now: Date, text: RunsText = RUNS_TEXT): { runs: number; failed: number; columns: RunsBandColumn[] } {
  const busiest = Math.max(1, ...days.map((d) => d.runs));
  const today = dayKey(now);
  const tall = (n: number, least: number) => (n > 0 ? Math.max(least, Math.round((n / busiest) * RUNS_BAND_HEIGHT)) : 0);
  const columns = days.map((d, i): RunsBandColumn => {
    const isToday = d.day === today;
    const date = fromKey(d.day);
    return {
      day: d.day,
      runs: d.runs,
      fine: tall(d.runs - d.failed, 3),
      failed: tall(d.failed, 4),
      today: isToday,
      tip: text.column(date, d.runs, isToday),
      label: isToday ? text.today : i % 7 === 0 && i < days.length - 3 ? text.short(date) : "",
      align: i === days.length - 1 ? "end" : i === 0 ? "start" : "middle",
    };
  });
  return { runs: days.reduce((n, d) => n + d.runs, 0), failed: days.reduce((n, d) => n + d.failed, 0), columns };
}

/** A run that went fine and changed nothing, which a busy day folds away. */
export function runQuiet(run: RunEntry): boolean {
  return run.state === "ok" && !run.failure && !run.parts?.length;
}

/** A day folds its quiet runs into one row once it has more of them than this. */
export const RUN_FOLD_FROM = 5;

export interface RunDayGroup {
  key: string;
  date: Date;
  runs: RunEntry[];
  /** The runs in view while the day is folded. */
  shown: RunEntry[];
  quiet: RunEntry[];
  folds: boolean;
}

/**
 * The runs, newest first, as one group a day. On a busy day the quiet runs
 * fold into one row, and with `withToday` an empty today stands first, so the
 * list says that nothing has run yet instead of starting at yesterday.
 */
export function runDayGroups(runs: readonly RunEntry[], now: Date, { withToday }: { withToday: boolean }): RunDayGroup[] {
  const days: RunDayGroup[] = [];
  for (const run of runs) {
    const key = dayKey(new Date(run.started));
    const last = days[days.length - 1];
    if (last?.key === key) last.runs.push(run);
    else days.push({ key, date: fromKey(key), runs: [run], shown: [], quiet: [], folds: false });
  }
  for (const day of days) {
    day.quiet = day.runs.filter(runQuiet);
    day.folds = day.quiet.length > RUN_FOLD_FROM;
    day.shown = day.folds ? day.runs.filter((r) => !runQuiet(r)) : day.runs;
  }
  const today = dayKey(now);
  if (withToday && days[0]?.key !== today) days.unshift({ key: today, date: fromKey(today), runs: [], shown: [], quiet: [], folds: false });
  return days;
}
