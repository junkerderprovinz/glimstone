<script lang="ts" module>
  import type { RateFieldText, SpeedUnit } from "@glimstone/core";

  export type { RateFieldText, RateUnit, SpeedUnit } from "@glimstone/core";

  export interface RateFieldProps {
    /** The limit in whole KB/s, 0 for none, bound with `bind:value`. */
    value: number;
    /** Called with the new limit in KB/s after each step and each amount typed. */
    onChange?: (kb: number) => void;
    /** What the field counts in: "bytes" climbs from KB/s into MB/s, "bits" stays in Mbit/s. The value is KB/s either way. Default "bytes". */
    speed?: SpeedUnit;
    /** A limit that changes with the time of day, in the app's own form such as rclone's "08:00,8M 23:00,off". The field shows it as it stands and offers one limit in its place. */
    timetable?: string;
    /** Drops the timetable for one limit. */
    onPlain?: () => void;
    /** The units and the empty field's words, `componentText(lang).rateField` or the app's own. */
    text: RateFieldText;
    /** Why the limit cannot stand, as a line under the field until it is fixed. */
    error?: string;
    disabled?: boolean;
    "aria-label"?: string;
  }
</script>

<script lang="ts">
  import { attachNumberSteppers, fieldErrorView, rateShown, rateStep, rateTyped, rateUnitText, syncNumberSteppers, type RateUnit } from "@glimstone/core";
  import Button from "./Button.svelte";
  import FieldErrorLine from "./FieldErrorLine.svelte";
  import { useFieldName } from "./fieldName.js";

  // A speed limit with its unit inside the field ("The rate field" in the
  // design language). The steppers climb from KB/s into MB/s and back,
  // typing counts in the unit shown, and an empty field is no limit. Inside a
  // FieldRow the row names it.
  let { value = $bindable(), onChange, speed, timetable, onPlain, text, error, disabled, "aria-label": ariaLabel }: RateFieldProps = $props();

  const name = useFieldName(() => ariaLabel ?? undefined);
  const id = $props.id();
  // The unit is part of what the field says, so a screen reader hears it after the amount.
  const unitId = `${id}-unit`;
  const err = $derived(fieldErrorView(error, id, unitId));
  let input = $state<HTMLInputElement | null>(null);
  // What is typed stays as typed, in the unit it was typed in, until the field is left.
  let draft = $state<{ amount: string; unit: RateUnit } | null>(null);
  const shown = $derived(draft ?? rateShown(value, speed));

  $effect(() => {
    void speed;
    draft = null;
  });

  function put(kb: number) {
    value = kb;
    onChange?.(kb);
  }

  $effect(() => {
    if (!input) return;
    return attachNumberSteppers(input, {
      stepper: {
        step(direction) {
          draft = null;
          put(rateStep(value, direction, speed));
        },
        can: (direction) => direction > 0 || value > 0,
      },
    });
  });

  $effect(() => {
    void [value, disabled];
    if (input) syncNumberSteppers(input);
  });

  function typedIn(e: Event & { currentTarget: HTMLInputElement }) {
    const amount = e.currentTarget.value;
    const unit = shown.unit;
    draft = { amount, unit };
    const kb = rateTyped(amount, unit);
    if (kb !== null) put(kb);
  }
</script>

{#if timetable !== undefined}
  <span data-glim="RateField" class="glim-rate glim-rate--timetable">
    <span class="glim-rate-timetable">
      <span class="glim-rate-timetable-said">{text.timetable}</span>
      <code dir="ltr">{timetable}</code>
    </span>
    {#if onPlain}
      <Button label={text.plain} labelKey="edit" {disabled} onClick={onPlain} />
    {/if}
  </span>
{:else}
  <span data-glim="RateField" class="glim-rate">
    <span class="glim-num-wrap">
      <input
        bind:this={input}
        {id}
        type="number"
        min="0"
        step="any"
        inputmode="decimal"
        aria-label={name()}
        aria-invalid={err.invalid}
        aria-describedby={err.describedBy}
        {disabled}
        placeholder={text.none}
        value={shown.amount}
        oninput={typedIn}
        onblur={() => (draft = null)}
        class="glim-num-input glim-num-field glim-num"
      />
      <span id={unitId} class="glim-num-unit">{rateUnitText(shown.unit, text)}</span>
    </span>
  </span>
  <FieldErrorLine id={err.errorId} {error} />
{/if}
