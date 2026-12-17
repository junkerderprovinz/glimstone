import { createEffect, createSignal, createUniqueId, on, onCleanup, Show } from "solid-js";
import { attachNumberSteppers, fieldErrorView, rateShown, rateStep, rateTyped, syncNumberSteppers, type RateFieldText, type RateUnit } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { FieldErrorLine } from "./fieldErrorLine.tsx";
import { useFieldName } from "./fieldName.ts";

export type { RateFieldText, RateUnit } from "@glimstone/core";

// A speed limit with its unit beside it ("The rate field" in the design
// language). The steppers climb from KB/s into MB/s and back, typing counts in
// the unit shown, and an empty field is no limit. Inside a FieldRow the row
// names it.

export interface RateFieldProps {
  /** The limit in whole KB/s, 0 for none. */
  value: number;
  /** Called with the new limit in KB/s after each step and each amount typed. */
  onChange: (kb: number) => void;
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

export function RateField(props: RateFieldProps) {
  const name = useFieldName(() => props["aria-label"]);
  const id = createUniqueId();
  // The unit is part of what the field says, so a screen reader hears it after the amount.
  const unitId = `${id}-unit`;
  const err = () => fieldErrorView(props.error, id, unitId);
  // What is typed stays as typed, in the unit it was typed in, until the field is left.
  const [draft, setDraft] = createSignal<{ amount: string; unit: RateUnit } | null>(null);
  const shown = () => draft() ?? rateShown(props.value);
  const [input, setInput] = createSignal<HTMLInputElement>();

  createEffect(() => {
    const el = input();
    if (!el) return;
    onCleanup(
      attachNumberSteppers(el, {
        stepper: {
          step(direction) {
            setDraft(null);
            props.onChange(rateStep(props.value, direction));
          },
          can: (direction) => direction > 0 || props.value > 0,
        },
      }),
    );
  });

  createEffect(
    on(
      () => [props.value, props.disabled, input()],
      () => {
        const el = input();
        if (el) syncNumberSteppers(el);
      },
    ),
  );

  return (
    <Show
      when={props.timetable === undefined}
      fallback={
        <span data-glim="RateField" class="glim-rate glim-rate--timetable">
          <span class="glim-rate-timetable">
            <span class="glim-rate-timetable-said">{props.text.timetable}</span>
            <code dir="ltr">{props.timetable}</code>
          </span>
          <Show when={props.onPlain}>
            <Button label={props.text.plain} labelKey="edit" disabled={props.disabled} onClick={() => props.onPlain!()} />
          </Show>
        </span>
      }
    >
      <span data-glim="RateField" class="glim-rate">
        <span class="glim-num-wrap">
          <input
            ref={setInput}
            id={id}
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            aria-label={name()}
            aria-invalid={err().invalid}
            aria-describedby={err().describedBy}
            disabled={props.disabled}
            placeholder={props.text.none}
            value={shown().amount}
            onInput={(e) => {
              const amount = e.currentTarget.value;
              const unit = shown().unit;
              setDraft({ amount, unit });
              const kb = rateTyped(amount, unit);
              if (kb !== null) props.onChange(kb);
            }}
            onBlur={() => setDraft(null)}
            class="glim-num-input glim-num-field glim-num glim-rate-input"
          />
        </span>
        <span id={unitId} class="glim-rate-unit">
          {shown().unit === "mb" ? props.text.mb : props.text.kb}
        </span>
      </span>
      <FieldErrorLine id={err().errorId} error={props.error} />
    </Show>
  );
}
