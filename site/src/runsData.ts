import { dayKey, type RunDayCount, type RunEntry, type RunMark } from "@glimstone/core";

// The run demos: a handful of jobs with their last runs, a month of runs a
// day, and the runs of the last days. Dates count back from today, so the
// demos always show today, yesterday and the weekdays before them.

const ok = (n: number): RunMark[] => Array<RunMark>(n).fill("ok");

/** Jobs with their runs, newest first. Camera import has run only three times. */
export const STRIP_JOBS: { name: string; meta: string; runs: RunMark[]; failed?: boolean }[] = [
  { name: "Old NAS", meta: "Last run Sunday, 04:01", runs: ["fail", "fail", ...ok(8)], failed: true },
  { name: "Documents", meta: "Next run today at 23:00", runs: ["warn", ...ok(11)] },
  { name: "Photos", meta: "Next run Monday at 06:00", runs: [...ok(6), "fail", ...ok(5)] },
  { name: "Camera import", meta: "Runs by hand", runs: ok(3) },
  { name: "Scans", meta: "Runs in real time", runs: [...ok(4), "stopped", ...ok(2)] },
];

const busy = [3, 4, 2, 0, 5, 3, 4, 6, 2, 3, 4, 1, 0, 3, 5, 4, 3, 2, 8, 4, 3, 3, 2, 4, 5, 3, 0, 4, 3, 2];
const broken = new Map([[4, 1], [11, 1], [18, 2], [25, 1]]);

/** Thirty days of runs up to today, a few of them failed. */
export function bandDays(today = new Date()): RunDayCount[] {
  return busy.map((runs, i) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (busy.length - 1 - i));
    return { day: dayKey(day), runs, failed: broken.get(i) ?? 0 };
  });
}

/** When the band's latest run started: yesterday at 22:02. */
export function bandLatest(today = new Date()): string {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 22, 2).toISOString();
}

/**
 * The runs of the last days, newest first. Today's fall between midnight and
 * now, so they stay today whenever the page is opened: one running, two that
 * changed something and seven quiet ones, which fold.
 */
export function dayRuns(now = new Date()): RunEntry[] {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const today = (share: number) => new Date(midnight.getTime() + (now.getTime() - midnight.getTime()) * share).toISOString();
  const before = (days: number, hour: number, minute: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, minute).toISOString();
  const quiet = [0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2].map((share, i): RunEntry => ({
    id: `quiet-${i}`,
    name: "Documents",
    started: today(share),
    state: "ok",
    took: "2 s",
  }));
  return [
    { id: "running", name: "Photos", started: today(0.98), state: "running", parts: [{ text: "120 copied" }] },
    { id: "copied", name: "Music mirror", started: today(0.9), state: "ok", parts: [{ text: "14 copied" }, { text: "2 moved" }, { text: "1.2 GB transferred" }], took: "48 s" },
    quiet[0]!,
    quiet[1]!,
    { id: "conflict", name: "Documents", started: today(0.65), state: "warn", parts: [{ text: "3 copied" }, { text: "1 conflict", warn: true }], took: "6 s" },
    ...quiet.slice(2),
    { id: "nas", name: "Old NAS", started: before(1, 22, 2), state: "fail", failure: "Old NAS did not answer. Check that it is switched on and reachable.", took: "30 s" },
    { id: "scans", name: "Scans", started: before(1, 9, 30), state: "stopped", parts: [{ text: "4 copied" }], took: "12 s" },
    { id: "music", name: "Music mirror", started: before(1, 3, 0), state: "ok", took: "4 s" },
    { id: "projects", name: "Projects", started: before(3, 2, 30), state: "ok", parts: [{ text: "8 copied" }, { text: "2 to the trash" }], took: "21 s" },
  ];
}
