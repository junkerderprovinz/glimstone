<script lang="ts" module>
  import type { UnitChoice } from "@glimstone/core";

  export type { UnitChoice } from "@glimstone/core";

  export interface UnitFieldProps<U extends string = string> {
    /** Bound with `bind:value`. */
    value: number;
    /** Called with each whole number in range. An emptied field is 0 where 0 is allowed. */
    onChange?: (value: number) => void;
    /** Bound with `bind:unit`. */
    unit: U;
    /** Called with the unit picked. The number stays, so 5 seconds become 5 minutes. */
    onUnitChange?: (unit: U) => void;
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
</script>

<script lang="ts" generics="U extends string">
  import { attachNumberSteppers, fieldErrorView, syncNumberSteppers, unitAmount } from "@glimstone/core";
  import FieldErrorLine from "./FieldErrorLine.svelte";
  import { useFieldName } from "./fieldName.js";
  import Select from "./Select.svelte";

  // A whole number with the unit it counts in chosen inside the field ("The
  // unit field" in the design language), for a duration such as "5 minutes".
  // Inside a FieldRow the row names it.
  let { value = $bindable(), onChange, unit = $bindable(), onUnitChange, units, unitLabel, min = 0, max, error, disabled = false, "aria-label": ariaLabel }: UnitFieldProps<U> = $props();

  const name = useFieldName(() => ariaLabel ?? undefined);
  const id = $props.id();
  // A reference to the picker would give its name, Unit, and not the unit picked.
  const unitId = `${id}-unit`;
  const err = $derived(fieldErrorView(error, id, unitId));
  let input: HTMLInputElement;
  let draft = $state<string | null>(null);

  $effect(() => attachNumberSteppers(input));
  // A value the app sets fires no input event, so the arrows look again.
  $effect(() => {
    void [value, draft, min, max, disabled];
    syncNumberSteppers(input);
  });

  function typedIn(e: Event & { currentTarget: HTMLInputElement }) {
    const raw = e.currentTarget.value;
    const n = unitAmount(e.currentTarget, min, max);
    draft = n === null || raw === "" ? raw : null;
    if (n === null || n === value) return;
    value = n;
    onChange?.(n);
  }
</script>

<span data-glim="UnitField" class="glim-num-wrap glim-unit-field">
  <input
    bind:this={input}
    {id}
    type="number"
    inputmode="numeric"
    {min}
    {max}
    aria-label={name()}
    aria-invalid={err.invalid}
    aria-describedby={err.describedBy}
    {disabled}
    value={draft ?? String(value)}
    oninput={typedIn}
    onblur={() => (draft = null)}
    class="glim-num-input glim-num-field glim-num"
  />
  <Select size="inset" width="steady" label={unitLabel} hideLabel options={[...units]} bind:value={unit} onChange={onUnitChange} {disabled} />
  <span id={unitId} hidden>{units.find((u) => u.value === unit)?.label}</span>
</span>
<FieldErrorLine id={err.errorId} {error} />
