import { useLayoutEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import { pressRowControl, pressRowSwitch, watchRowStack, type PillTone } from "@glimstone/core";
import { FieldRowContext } from "./fieldName.ts";
import { InfoBubble } from "./InfoBubble.tsx";
import { Pill } from "./Pill.tsx";

// One labelled row of a card or a window (rule 35): the name at its start and
// the control at its end, which takes its accessible name from `label`. A row
// with a switch is one target from end to end.

export interface FieldRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The row's name, and the accessible name of the control in it. */
  label: string;
  /** Draws the words in other markup, such as a quiet "optional". The name stays `label`. */
  drawn?: ReactNode;
  /** What the row does, drawn as an "(i)" beside the name. */
  hint?: string;
  /** A row with only a value to show holds it as a pill. */
  value?: string | number;
  /** The pill's tone. */
  tone?: PillTone;
  /** In a FieldRowGroup with columns, spans all of them. */
  wide?: boolean;
  /** For a number of a few digits: the field stays narrow and does not share the width of the card's other fields. */
  short?: boolean;
  /** The control. */
  children?: ReactNode;
  className?: string;
}

export function FieldRow({ label, drawn, hint, value, tone, wide, short, children, className, onClick, ...rest }: FieldRowProps) {
  // A control in the row may take the row away before its click bubbles up,
  // which empties this ref, so the row's own click takes the row from the event.
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => watchRowStack(row.current!), []);
  const control =
    children ??
    (value !== undefined && (
      <Pill className="glim-num" tone={tone}>
        {value}
      </Pill>
    ));
  return (
    <FieldRowContext.Provider value={label}>
      <div
        data-glim="FieldRow"
        data-press=""
        {...rest}
        ref={row}
        onClick={(e) => {
          onClick?.(e);
          pressRowSwitch(e.currentTarget, e.target);
        }}
        className={["glim-field-row", wide && "glim-field-row--wide", short && "glim-field-row--short", className].filter(Boolean).join(" ")}>
        <span className="glim-field-row-name">
          <span className="glim-field-row-label" onClick={() => pressRowControl(row.current!)}>
            {drawn ?? label}
          </span>
          {hint && <InfoBubble tip={hint} />}
        </span>
        {control}
      </div>
    </FieldRowContext.Provider>
  );
}
