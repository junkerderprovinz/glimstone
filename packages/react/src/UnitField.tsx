import { useEffect, useId, useRef, useState } from "react";
import { attachNumberSteppers, fieldErrorView, syncNumberSteppers, unitAmount, type UnitChoice } from "@glimstone/core";
import { FieldErrorLine } from "./fieldErrorLine.tsx";
import { useFieldName } from "./fieldName.ts";
import { Select } from "./Select.tsx";

export type { UnitChoice } from "@glimstone/core";

// A whole number with the unit it counts in chosen inside the field ("The unit
// field" in the design language), for a duration such as "5 minutes". Inside a
// FieldRow the row names it.

export interface UnitFieldProps<U extends string = string> {
  value: number;
  /** Called with each whole number in range. An emptied field is 0 where 0 is allowed. */
  onChange: (value: number) => void;
  unit: U;
  /** Called with the unit picked. The number stays, so 5 seconds become 5 minutes. */
  onUnitChange: (unit: U) => void;
  /** The units to pick from, the smallest first. */
  units: readonly UnitChoice<U>[];
  /** The picker's name for a screen reader, such as "Unit". */
  unitLabel: string;
  min?: number;
  max?: number;
  /** Why the value cannot stand, as a line under the field until it is fixed. */
  error?: string;
  disabled?: boolean;
  "aria-label"?: string;
}

export function UnitField<U extends string = string>({
  value,
  onChange,
  unit,
  onUnitChange,
  units,
  unitLabel,
  min = 0,
  max,
  error,
  disabled = false,
  "aria-label": ariaLabel,
}: UnitFieldProps<U>) {
  const name = useFieldName(ariaLabel);
  const id = useId();
  // A reference to the picker would give its name, Unit, and not the unit picked.
  const unitId = `${id}-unit`;
  const err = fieldErrorView(error, id, unitId);
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => attachNumberSteppers(input.current!), []);
  // A value the app sets fires no input event, so the arrows look again.
  useEffect(() => syncNumberSteppers(input.current!), [value, draft, min, max, disabled]);

  return (
    <>
      <span data-glim="UnitField" className="glim-num-wrap glim-unit-field">
        <input
          ref={input}
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          aria-label={name}
          aria-invalid={err.invalid}
          aria-describedby={err.describedBy}
          disabled={disabled}
          value={draft ?? String(value)}
          onChange={(e) => {
            const raw = e.currentTarget.value;
            const n = unitAmount(e.currentTarget, min, max);
            setDraft(n === null || raw === "" ? raw : null);
            if (n !== null && n !== value) onChange(n);
          }}
          onBlur={() => setDraft(null)}
          className="glim-num-input glim-num-field glim-num"
        />
        <Select size="inset" width="steady" label={unitLabel} hideLabel options={[...units]} value={unit} onChange={onUnitChange} disabled={disabled} />
        <span id={unitId} hidden>
          {units.find((u) => u.value === unit)?.label}
        </span>
      </span>
      <FieldErrorLine id={err.errorId} error={error} />
    </>
  );
}
