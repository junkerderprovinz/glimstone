import { createEffect, createSignal, createUniqueId, mergeProps, on, onCleanup, onMount } from "solid-js";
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

export function UnitField<U extends string = string>(own: UnitFieldProps<U>) {
  const props = mergeProps({ min: 0, disabled: false }, own);
  const name = useFieldName(() => props["aria-label"]);
  const id = createUniqueId();
  // A reference to the picker would give its name, Unit, and not the unit picked.
  const unitId = `${id}-unit`;
  const err = () => fieldErrorView(props.error, id, unitId);
  const [draft, setDraft] = createSignal<string | null>(null);
  let input!: HTMLInputElement;

  onMount(() => onCleanup(attachNumberSteppers(input)));
  // A value the app sets fires no input event, so the arrows look again.
  createEffect(on(() => [props.value, draft(), props.min, props.max, props.disabled], () => syncNumberSteppers(input)));

  return (
    <>
      <span data-glim="UnitField" class="glim-num-wrap glim-unit-field">
        <input
          ref={input}
          id={id}
          type="number"
          inputMode="numeric"
          min={props.min}
          max={props.max}
          aria-label={name()}
          aria-invalid={err().invalid}
          aria-describedby={err().describedBy}
          disabled={props.disabled}
          value={draft() ?? String(props.value)}
          onInput={(e) => {
            const raw = e.currentTarget.value;
            const n = unitAmount(e.currentTarget, props.min, props.max);
            setDraft(n === null || raw === "" ? raw : null);
            if (n !== null && n !== props.value) props.onChange(n);
          }}
          onBlur={() => setDraft(null)}
          class="glim-num-input glim-num-field glim-num"
        />
        <Select size="inset" width="steady" label={props.unitLabel} hideLabel options={[...props.units]} value={props.unit} onChange={(unit) => props.onUnitChange(unit)} disabled={props.disabled} />
        <span id={unitId} hidden>
          {props.units.find((u) => u.value === props.unit)?.label}
        </span>
      </span>
      <FieldErrorLine id={err().errorId} error={props.error} />
    </>
  );
}
