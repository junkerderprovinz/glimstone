// The rate field without a framework ("The rate field" in design-language.md):
// a speed limit in KB/s that reads in MB/s from one megabyte on, so the
// steppers climb from kilobytes into megabytes and back without a unit to
// pick. In an app that shows speeds in bits it reads in Mbit/s throughout. The
// value is whole KB/s either way and 0 is no limit; the app turns it into its
// own form, such as rclone's "750k".

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { MBIT_RATE, type SpeedUnit } from "./speedUnit.ts";

export type RateFieldText = ComponentWords["rateField"];

export const RATE_FIELD_TEXT: RateFieldText = en.rateField;

export type RateUnit = "kb" | "mb" | "mbit";

const MB = 1024;

// A megabit is 1,000,000 bits and a KB 1024 bytes of 8 bits.
const KB_PER_MBIT = 1_000_000 / 8 / 1024;

// One KB/s is less than a hundredth of a Mbit/s, so an amount with two decimals
// reads the same after it was rounded to whole KB/s.
const hundredths = (kb: number) => Math.round((kb / KB_PER_MBIT) * 100);

/** The amount as the field shows it and its unit. No limit is an empty field. */
export function rateShown(kb: number, speed: SpeedUnit = "bytes"): { amount: string; unit: RateUnit } {
  if (speed === "bits") return { amount: kb <= 0 ? "" : String(hundredths(kb) / 100), unit: "mbit" };
  if (kb <= 0) return { amount: "", unit: "kb" };
  if (kb < MB) return { amount: String(Math.round(kb)), unit: "kb" };
  return { amount: String(Math.round((kb / MB) * 100) / 100), unit: "mb" };
}

/** The unit's words behind the amount. */
export function rateUnitText(unit: RateUnit, text: RateFieldText): string {
  return unit === "mbit" ? MBIT_RATE : text[unit];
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

// The same in hundredths of a Mbit/s.
function bitGap(at: number): number {
  if (at < 100) return 10;
  if (at < 1000) return 50;
  if (at < 10_000) return 100;
  return 1000;
}

function nextMark(at: number, direction: 1 | -1, gapAt: (at: number) => number): number {
  if (direction > 0) return (Math.floor(at / gapAt(at)) + 1) * gapAt(at);
  return at <= 0 ? 0 : (Math.ceil(at / gapAt(at - 1)) - 1) * gapAt(at - 1);
}

/**
 * The next mark above or below a rate, in KB/s. Past 950 KB/s the next one up is
 * 1 MB/s, and below 10 KB/s or 0.1 Mbit/s lies no limit.
 */
export function rateStep(kb: number, direction: 1 | -1, speed: SpeedUnit = "bytes"): number {
  // The marks are met on the amount shown, which hides the rounding to whole KB/s.
  if (speed === "bits") return Math.round((nextMark(hundredths(kb), direction, bitGap) / 100) * KB_PER_MBIT);
  if (direction > 0 && kb >= 950 && kb < MB) return MB;
  if (direction < 0 && kb > 950 && kb <= MB) return 950;
  return nextMark(kb, direction, gap);
}

/** A typed amount in the unit the field shows, as whole KB/s, or null while it is no amount. Empty is no limit. */
export function rateTyped(raw: string, unit: RateUnit): number | null {
  const s = raw.trim().replace(",", ".");
  if (s === "") return 0;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * { kb: 1, mb: MB, mbit: KB_PER_MBIT }[unit]);
}
