import { children, onCleanup, onMount, Show, splitProps, type JSX } from "solid-js";
import { pressRowControl, pressRowSwitch, watchRowStack, type PillTone } from "@glimstone/core";
import { FieldRowContext } from "./fieldName.ts";
import { InfoBubble } from "./InfoBubble.tsx";
import { Pill } from "./Pill.tsx";

// One labelled row of a card or a window (rule 35): the name at its start and
// the control at its end, which takes its accessible name from `label`. A row
// with a switch is one target from end to end.

export interface FieldRowProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "class"> {
  /** The row's name, and the accessible name of the control in it. */
  label: string;
  /** Draws the words in other markup, such as a quiet "optional". The name stays `label`. */
  drawn?: JSX.Element;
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
  children?: JSX.Element;
  class?: string;
}

export function FieldRow(props: FieldRowProps) {
  const [own, rest] = splitProps(props, ["label", "drawn", "hint", "value", "tone", "wide", "short", "children", "class", "onClick"]);
  let row!: HTMLDivElement;
  onMount(() => onCleanup(watchRowStack(row)));
  return (
    <FieldRowContext.Provider value={() => own.label}>
      {(() => {
        // Resolved inside the provider, so a control finds the row's name.
        const given = children(() => own.children);
        const control = () =>
          given() ?? (
            <Show when={own.value !== undefined}>
              <Pill class="glim-num" tone={own.tone}>
                {own.value}
              </Pill>
            </Show>
          );
        return (
          <div
            data-glim="FieldRow"
            data-press=""
            {...rest}
            ref={row}
            onClick={(e) => {
              if (typeof own.onClick === "function") own.onClick(e);
              pressRowSwitch(row, e.target);
            }}
            class={["glim-field-row", own.wide && "glim-field-row--wide", own.short && "glim-field-row--short", own.class].filter(Boolean).join(" ")}>
            <span class="glim-field-row-name">
              <span class="glim-field-row-label" onClick={() => pressRowControl(row)}>
                {own.drawn ?? own.label}
              </span>
              <Show when={own.hint}>{(hint) => <InfoBubble tip={hint()} />}</Show>
            </span>
            {control()}
          </div>
        );
      })()}
    </FieldRowContext.Provider>
  );
}
