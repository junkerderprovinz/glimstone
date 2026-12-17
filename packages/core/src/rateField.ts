// The rate field without a framework ("The rate field" in design-language.md):
// a speed limit in KB/s that reads in MB/s from one megabyte on, so the
// steppers climb from kilobytes into megabytes and back without a unit to
// pick. The value is whole KB/s and 0 is no limit; the app turns it into its
// own form, such as rclone's "750k".

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";

export type RateFieldText = ComponentWords["rateField"];

export const RATE_FIELD_TEXT: RateFieldText = en.rateField;

export type RateUnit = "kb" | "mb";

const MB = 1024;

/** The amount as the field shows it and its unit. No limit is an empty field. */
export function rateShown(kb: number): { amount: string; unit: RateUnit } {
  if (kb <= 0) return { amount: "", unit: "kb" };
  if (kb < MB) return { amount: String(Math.round(kb)), unit: "kb" };
  return { amount: String(Math.round((kb / MB) * 100) / 100), unit: "mb" };
}

// The distance between two marks: fine where a few KB/s matter, coarse where
// only megabytes do.
function gap(kb: number): number {
  if (kb < 100) return 10;
  if (kb < 1000) return 50;
  if (kb < 10 * MB) return MB / 2;
  if (kb < 100 * MB) return MB;
  return 10 * MB;
}

/** The next mark above or below a rate. Past 950 KB/s the next one up is 1 MB/s, and below 10 KB/s lies no limit. */
export function rateStep(kb: number, direction: 1 | -1): number {
  if (direction > 0) {
    if (kb >= 950 && kb < MB) return MB;
    const g = gap(kb);
    return Math.floor(kb / g) * g + g;
  }
  if (kb <= 0) return 0;
  if (kb > 950 && kb <= MB) return 950;
  const g = gap(kb - 1);
  return Math.ceil(kb / g) * g - g;
}

/** A typed amount in the unit the field shows, as whole KB/s, or null while it is no amount. Empty is no limit. */
export function rateTyped(raw: string, unit: RateUnit): number | null {
  const s = raw.trim().replace(",", ".");
  if (s === "") return 0;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(unit === "mb" ? n * MB : n);
}
