// The choice between MB/s and Mbit/s without a framework ("The speed unit" in
// design-language.md). The app keeps the choice and hands it to formatRate and
// to every RateField. A size stays in bytes.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";

/** What a speed is counted in: bytes, such as MB/s, or bits, such as Mbit/s. */
export type SpeedUnit = "bytes" | "bits";

/** The megabit per second, written alike in every language. */
export const MBIT_RATE = "Mbit/s";

/** The words of the choice, with the megabyte per second as the language writes it. */
export type SpeedUnitText = ComponentWords["speedUnit"] & { bytes: string };

export function speedUnitText(w: ComponentWords): SpeedUnitText {
  return { ...w.speedUnit, bytes: w.rateField.mb };
}

export const SPEED_UNIT_TEXT: SpeedUnitText = speedUnitText(en);

/** The two segments of the choice. */
export function speedUnitItems(text: SpeedUnitText): { id: SpeedUnit; label: string }[] {
  return [
    { id: "bytes", label: text.bytes },
    { id: "bits", label: MBIT_RATE },
  ];
}
