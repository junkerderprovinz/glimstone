import { createEffect, createUniqueId, mergeProps, on, onCleanup, onMount, Show, splitProps, type JSX } from "solid-js";
import { attachNumberSteppers, fieldErrorView, syncNumberSteppers } from "@glimstone/core";
import { FieldErrorLine } from "./fieldErrorLine.tsx";
import { useFieldName } from "./fieldName.ts";

// A number input with its two steppers inside the field; the steppers, the
// wheel and the greying at the ends come from numberField.ts in the core. The
// props are a native <input>'s, so a call site swaps `<input type="number"`
// for `<NumberField`. Inside a FieldRow the row names it.

export interface NumberFieldProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "class" | "ref"> {
  /** The bounds and the step. The steppers, the arrow keys and the wheel all
   *  go through the input's own stepUp(), so the range lives here alone. */
  min?: number | string;
  max?: number | string;
  step?: number | string;
  /** Called alike for typing, the arrow keys, the steppers and the wheel,
   *  which steps the value only while the field has focus. */
  onChange?: (e: Event & { currentTarget: HTMLInputElement }) => void;
  /** Why the value cannot stand, as a line under the field until it is fixed. */
  error?: string;
  /** What the number counts, such as "days", inside the field against the arrows. An empty field shows its placeholder there instead. */
  unit?: string;
  /** Classes for the input. A width set here has to be definite, since the
   *  arrows sit against the input's end. */
  class?: string;
  ref?: HTMLInputElement | ((el: HTMLInputElement) => void);
}

export function NumberField(props: NumberFieldProps) {
  const merged = mergeProps({ class: "" }, props);
  const [own, rest] = splitProps(merged, ["class", "ref", "error", "unit", "onChange", "aria-label", "aria-describedby"]);
  const name = useFieldName(() => own["aria-label"]);
  const fallback = createUniqueId();
  // The unit is part of what the field says, so a screen reader hears it after the number.
  const unitId = () => `${rest.id ?? fallback}-unit`;
  const err = () => fieldErrorView(own.error, rest.id ?? fallback, own.unit ? [own["aria-describedby"], unitId()].filter(Boolean).join(" ") : own["aria-describedby"]);
  let input!: HTMLInputElement;

  onMount(() => onCleanup(attachNumberSteppers(input)));

  // A value the app sets fires no input event, so the arrows look again.
  createEffect(
    on(
      () => [rest.value, rest.min, rest.max, rest.step, rest.disabled, rest.readonly],
      () => syncNumberSteppers(input),
    ),
  );

  return (
    <>
      <span data-glim="NumberField" class="glim-num-wrap">
        <input
          {...rest}
          aria-label={name()}
          aria-invalid={err().invalid}
          aria-describedby={err().describedBy}
          ref={(el) => {
            input = el;
            if (typeof own.ref === "function") own.ref(el);
          }}
          onInput={(e) => own.onChange?.(e)}
          type="number"
          class={`glim-num-input glim-num-field glim-num ${own.class}`.trim()}
        />
        <Show when={own.unit}>
          <span id={unitId()} class="glim-num-unit">
            {own.unit}
          </span>
        </Show>
      </span>
      <FieldErrorLine id={err().errorId} error={own.error} />
    </>
  );
}
