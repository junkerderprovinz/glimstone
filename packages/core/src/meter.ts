// What a Meter and a ProgressBar show for a value. A meter is a level that
// stands, such as how full a disk is; a progress bar is work that moves toward
// its end. Both take a value from 0 to 1, and without one they are busy: the
// level is still being read, or the work has no measure yet.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { formatFileSize } from "./fileUpload.ts";
import { fill } from "./fortressText.ts";

export type MeterSize = "small" | "medium";

export interface BarView {
  /** The track's class list. */
  className: string;
  /** The fill's width as a CSS percentage, or null while indeterminate. */
  width: string | null;
  /** The value in whole percent for aria-valuenow, or null while indeterminate. */
  percent: number | null;
}

function measure(value: number | null | undefined): { v: number | null; width: string | null; percent: number | null } {
  if (value == null || Number.isNaN(value)) return { v: null, width: null, percent: null };
  const v = Math.min(1, Math.max(0, value));
  return { v, width: `${Math.round(v * 1000) / 10}%`, percent: Math.round(v * 100) };
}

export interface MeterOptions {
  size?: MeterSize;
  /** From here on the fill is the fault colour. */
  threshold?: number;
  /** From here up to `threshold` the fill is the warning colour. */
  warnAt?: number;
  /** Slim and grey, for a footer line or a dense list where an accent bar on
   *  every row would shout. */
  quiet?: boolean;
}

/**
 * A meter's look. At or past `threshold` the fill turns to the fault colour,
 * quiet or not, since a disk that is nearly full is a problem to see from
 * across the room.
 */
export function meterView(value: number | null | undefined, { size = "medium", threshold = 0.9, warnAt, quiet = false }: MeterOptions = {}): BarView {
  const { v, width, percent } = measure(value);
  const classes = ["glim-meter", "glim-meter-track", `glim-meter-track--${size}`];
  if (quiet) classes.push("glim-meter-track--quiet");
  if (v === null) classes.push("glim-meter-track--busy");
  else if (v >= threshold) classes.push("glim-meter-track--full");
  else if (warnAt !== undefined && v >= warnAt) classes.push("glim-meter-track--warn");
  return { className: classes.join(" "), width, percent };
}

/** How much a disk or a storage holds, in bytes. Either of `used` and `free` will do. */
export interface MeterSpace {
  total: number;
  used?: number;
  free?: number;
}

export type SpaceMeterText = ComponentWords["spaceMeter"];

export const SPACE_METER_TEXT: SpaceMeterText = en.spaceMeter;

/** Where a space meter turns to the warning colour, a quarter before it is full. */
export const SPACE_WARN_AT = 0.75;

function pageLang(): string | undefined {
  return typeof document === "object" ? document.documentElement.lang || undefined : undefined;
}

/**
 * A space meter's level and the two lines under it, what is used and what is
 * free of the whole, with the sizes written in `lang`, the page's language
 * when left out. Null while there is no whole to measure against.
 */
export function spaceMeterView(space: MeterSpace, text: SpaceMeterText, lang = pageLang()): { value: number; used: string; free: string } | null {
  const { total } = space;
  if (!(total > 0)) return null;
  const used = Math.min(total, Math.max(0, space.used ?? total - (space.free ?? 0)));
  const free = Math.max(0, space.free ?? total - used);
  const size = (n: number) => formatFileSize(n, lang);
  return { value: used / total, used: fill(text.used, { used: size(used) }), free: fill(text.free, { free: size(free), total: size(total) }) };
}

/**
 * A space meter's track, an 8px bar that warns from `warnAt`. A storage that
 * is nearly empty keeps a sliver of fill, so the bar never reads as unread.
 */
export function spaceMeterBar(value: number, { threshold = 0.9, warnAt = SPACE_WARN_AT }: { threshold?: number; warnAt?: number } = {}): BarView {
  const view = meterView(value, { threshold, warnAt });
  return { ...view, className: `${view.className} glim-meter-track--space`, width: `${Math.max(view.percent ?? 0, 2)}%` };
}

/**
 * A progress bar's look. The sheen runs only while the work does: it stops
 * when the bar is paused, finished or failed, since a light still travelling a
 * finished bar contradicts the number beside it.
 */
let percentFormat: Intl.NumberFormat | undefined;

/**
 * The figure a meter shows beside its track: the app's own words where it has
 * them, else the percentage. Nothing while the level is still being read,
 * since the stripes already say so.
 */
export function meterFigure(percent: number | null, figure?: string): string {
  if (percent === null) return "";
  if (figure) return figure;
  percentFormat ??= new Intl.NumberFormat(typeof document === "object" ? document.documentElement.lang || undefined : undefined, { style: "percent" });
  return percentFormat.format(percent / 100);
}

/** Whether a meter shows its figure: a medium one does unless it is quiet. */
export function meterShowsValue(size: MeterSize, quiet: boolean | undefined, showValue: boolean | undefined): boolean {
  return showValue ?? (size === "medium" && !quiet);
}

export function progressView(value: number | null | undefined, state: { paused?: boolean; failed?: boolean } = {}): BarView {
  const { v, width, percent } = measure(value);
  const classes = ["glim-meter", "glim-progress"];
  if (v === null) classes.push("glim-progress--busy");
  if (state.failed) classes.push("glim-progress--failed");
  else if (state.paused) classes.push("glim-progress--paused");
  else if (v === 1) classes.push("glim-progress--done");
  return { className: classes.join(" "), width, percent };
}
