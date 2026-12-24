import { useEffect, useId, useRef, useState } from "react";
import { attachNumberSteppers, fieldErrorView, rateShown, rateStep, rateTyped, rateUnitText, syncNumberSteppers, type RateFieldText, type RateUnit, type SpeedUnit } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { FieldErrorLine } from "./fieldErrorLine.tsx";
import { useFieldName } from "./fieldName.ts";

export type { RateFieldText, RateUnit, SpeedUnit } from "@glimstone/core";

// A speed limit with its unit inside the field ("The rate field" in the
// design language). The steppers climb from KB/s into MB/s and back, typing
// counts in the unit shown, and an empty field is no limit. Inside a FieldRow
// the row names it.

export interface RateFieldProps {
  /** The limit in whole KB/s, 0 for none. */
  value: number;
  /** Called with the new limit in KB/s after each step and each amount typed. */
  onChange: (kb: number) => void;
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

export function RateField({ value, onChange, speed, timetable, onPlain, text, error, disabled, "aria-label": ariaLabel }: RateFieldProps) {
  const name = useFieldName(ariaLabel);
  const id = useId();
  // The unit is part of what the field says, so a screen reader hears it after the amount.
  const unitId = `${id}-unit`;
  const err = fieldErrorView(error, id, unitId);
  const input = useRef<HTMLInputElement | null>(null);
  // What is typed stays as typed, in the unit it was typed in, until the field is left.
  const [draft, setDraft] = useState<{ amount: string; unit: RateUnit } | null>(null);
  const now = useRef({ value, onChange, speed });
  now.current = { value, onChange, speed };
  const shown = draft ?? rateShown(value, speed);

  useEffect(() => setDraft(null), [speed]);

  useEffect(() => {
    if (!input.current) return;
    return attachNumberSteppers(input.current, {
      stepper: {
        step(direction) {
          setDraft(null);
          now.current.onChange(rateStep(now.current.value, direction, now.current.speed));
        },
        can: (direction) => direction > 0 || now.current.value > 0,
      },
    });
  }, [timetable === undefined]);

  useEffect(() => {
    if (input.current) syncNumberSteppers(input.current);
  }, [value, disabled]);

  if (timetable !== undefined) {
    return (
      <span data-glim="RateField" className="glim-rate glim-rate--timetable">
        <span className="glim-rate-timetable">
          <span className="glim-rate-timetable-said">{text.timetable}</span>
          <code dir="ltr">{timetable}</code>
        </span>
        {onPlain && <Button label={text.plain} labelKey="edit" disabled={disabled} onClick={onPlain} />}
      </span>
    );
  }

  return (
    <>
      <span data-glim="RateField" className="glim-rate">
        <span className="glim-num-wrap">
          <input
            ref={input}
            id={id}
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            aria-label={name}
            aria-invalid={err.invalid}
            aria-describedby={err.describedBy}
            disabled={disabled}
            placeholder={text.none}
            value={shown.amount}
            onChange={(e) => {
              const unit = shown.unit;
              setDraft({ amount: e.currentTarget.value, unit });
              const kb = rateTyped(e.currentTarget.value, unit);
              if (kb !== null) onChange(kb);
            }}
            onBlur={() => setDraft(null)}
            className="glim-num-input glim-num-field glim-num"
          />
          <span id={unitId} className="glim-num-unit">
            {rateUnitText(shown.unit, text)}
          </span>
        </span>
      </span>
      <FieldErrorLine id={err.errorId} error={error} />
    </>
  );
}
