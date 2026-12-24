// The words of a FileUpload and the size of a file in them. Zag's file-upload
// machine takes the drop, the picker and the checks; an app passes its own
// words, and a refused file is named with the reason it was refused.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { fill } from "./fortressText.ts";
import { MBIT_RATE, type SpeedUnit } from "./speedUnit.ts";

/** Why a file was refused, as Zag's machine names it. */
export type FileRefusal = "TOO_MANY_FILES" | "FILE_INVALID_TYPE" | "FILE_TOO_LARGE" | "FILE_TOO_SMALL" | "FILE_INVALID" | "FILE_EXISTS";

export interface FileUploadText {
  /** The words in the drop zone, which is also the button that opens the picker. */
  drop: string;
  /** The name of a file's remove button. */
  remove: (name: string) => string;
  /** The line under the list for a file that was refused. */
  refused: (name: string, reason: FileRefusal) => string;
}

/** The words of a FileUpload from a language's table, its counts in that language's digits. */
export function fileUploadText(w: ComponentWords["fileUpload"], lang: string): FileUploadText {
  return {
    drop: w.drop,
    remove: (name) => fill(w.remove, { name }),
    refused: (name, reason) => fill(w.refused[reason], { name }),
  };
}

export const FILE_UPLOAD_TEXT: FileUploadText = fileUploadText(en.fileUpload, "en");

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;
const BIT_RATES = ["bit/s", "Kbit/s", MBIT_RATE, "Gbit/s"];

// The k of a two-letter unit such as kB, ko or кБ, not that of a word written out.
const SHORT_K = /(^|\P{L})[kк](?=\p{L}(?!\p{L}))/u;

// Below 100 the first decimal still tells two values apart. A byte or a bit has no part.
const digits = (value: number, unit: number) => ({ maximumFractionDigits: unit === 0 || value >= 100 ? 0 : 1 });

function scale(value: number, step: number, units: number): [value: number, unit: number] {
  let unit = 0;
  while (value >= step && unit < units - 1) {
    value /= step;
    unit++;
  }
  return [value, unit];
}

/**
 * A size in the largest unit that keeps it at one or more, in the page's
 * language. It counts in steps of 1024, as the systems the apps run on do, so a
 * 4 TB disk reads as the 3.6 TB its own tools show. The kilobyte takes a
 * capital like every larger unit, KB beside MB.
 */
export function formatFileSize(bytes: number, locale?: string): string {
  const [value, unit] = scale(bytes, 1024, UNITS.length);
  const size = new Intl.NumberFormat(locale, { style: "unit", unit: UNITS[unit], unitDisplay: "short", ...digits(value, unit) }).format(value);
  return UNITS[unit] === "kilobyte" ? size.replace(SHORT_K, (k) => k.toUpperCase()) : size;
}

/**
 * A speed from bytes per second. In bytes it is the size formatFileSize writes,
 * per second, such as "2.4 KB/s", and "/s" stays short where a language spells
 * the second out. In bits it counts in steps of 1000, such as "2.5 Mbit/s", and
 * the unit is the same in every language, because the short bit units of Intl,
 * such as "Mb", read like bytes.
 */
export function formatRate(bytesPerSecond: number, locale?: string, speed: SpeedUnit = "bytes"): string {
  if (speed === "bytes") return `${formatFileSize(bytesPerSecond, locale)}/s`;
  const [value, unit] = scale(bytesPerSecond * 8, 1000, BIT_RATES.length);
  return `${new Intl.NumberFormat(locale, digits(value, unit)).format(value)} ${BIT_RATES[unit]}`;
}

export interface UploadProgressView {
  /** "sending" while the file goes up, "done" once it is there, undefined while the app says nothing. */
  state: "sending" | "done" | undefined;
  /** How far it has gone, from 0 to 1, for the row's fill. */
  share: number | undefined;
}

/** How a file's row shows what the app says of its upload, from 0 to 1. */
export function uploadProgressView(sent: number | undefined): UploadProgressView {
  if (sent === undefined || Number.isNaN(sent)) return { state: undefined, share: undefined };
  const share = Math.min(1, Math.max(0, sent));
  return { state: share >= 1 ? "done" : "sending", share };
}
