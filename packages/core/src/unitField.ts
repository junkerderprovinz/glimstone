// The unit field without a framework ("The unit field" in
// design-language.md): a whole number and the unit it counts in, both picked
// inside one field, for a duration such as "5 minutes".

/** One unit the field offers. The label is in the interface language and may follow the number, such as "minute" and "minutes". */
export interface UnitChoice<U extends string = string> {
  value: U;
  label: string;
}

/**
 * The whole number typed into the field, or null while it is none or lies
 * outside the range. An emptied field counts as 0 where 0 is allowed, but one
 * with letters in it hands out an empty value too, which `badInput` tells apart.
 */
export function unitAmount(input: { value: string; validity: { badInput: boolean } }, min = 0, max = Infinity): number | null {
  if (input.validity.badInput) return null;
  const n = Number(input.value);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}
