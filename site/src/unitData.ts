// The unit field demo: a time limit in the units a person thinks in, whose
// labels follow the number.
import type { UnitChoice } from "@glimstone/core";

export type TimeUnit = "second" | "minute" | "hour" | "day";

export const timeUnits = (n: number): UnitChoice<TimeUnit>[] =>
  (["second", "minute", "hour", "day"] as const).map((unit) => ({ value: unit, label: n === 1 ? unit : `${unit}s` }));

export const limitError = (n: number, unit: TimeUnit) => (unit === "day" && n > 7 ? "A run ends after seven days at the latest." : undefined);
