import { createEffect, createUniqueId, mergeProps, on, Show, splitProps, type JSX } from "solid-js";
import { fieldErrorView, fieldIntroView, fitTextArea, textFieldClass, type FieldWidth } from "@glimstone/core";
import { FieldErrorLine } from "./fieldErrorLine.tsx";
import { useFieldName } from "./fieldName.ts";
import { InfoBubble } from "./InfoBubble.tsx";

export type { FieldWidth } from "@glimstone/core";

// A line of text and a few lines of text: borderless and filled, focus shown in
// the fill (rule 14). The props are a native element's, so a call site swaps
// `<input class="glim-input"` for `<TextField` and keeps its own listeners.

export interface TextFieldProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "width" | "class"> {
  /** The accessible name. Inside a FieldRow the row gives it. */
  label?: string;
  /** Sets a path or a token in monospace. */
  mono?: boolean;
  width?: FieldWidth;
  /** Why the value cannot stand, as a line under the field until it is fixed. */
  error?: string;
  class?: string;
}

export function TextField(props: TextFieldProps) {
  const merged = mergeProps({ type: "text" }, props);
  const [own, rest] = splitProps(merged, ["label", "mono", "width", "error", "class", "type", "id", "aria-describedby"]);
  const name = useFieldName(() => own.label);
  const fallback = createUniqueId();
  const err = () => fieldErrorView(own.error, own.id ?? fallback, own["aria-describedby"]);
  return (
    <>
      <input
        data-glim="TextField"
        aria-label={name()}
        {...rest}
        id={own.id}
        aria-invalid={err().invalid}
        aria-describedby={err().describedBy}
        type={own.type}
        class={`${textFieldClass({ width: own.width, mono: own.mono })} ${own.class ?? ""}`.trim()}
      />
      <FieldErrorLine id={err().errorId} error={own.error} />
    </>
  );
}

export interface TextAreaProps extends Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, "class"> {
  /** The accessible name. Inside a FieldRow the row gives it. */
  label?: string;
  /** Sets the text in monospace. */
  mono?: boolean;
  width?: FieldWidth;
  /** What goes into the field, over it, such as "One pattern per line". */
  intro?: string;
  /** What the text does, drawn as an "(i)" beside the intro. */
  hint?: string;
  /** Why the value cannot stand, as a line under the field until it is fixed. */
  error?: string;
  class?: string;
}

export function TextArea(props: TextAreaProps) {
  const [own, rest] = splitProps(props, ["label", "mono", "width", "intro", "hint", "error", "class", "id", "ref", "onInput", "aria-describedby"]);
  const name = useFieldName(() => own.label);
  const fallback = createUniqueId();
  const lead = () => fieldIntroView(own.intro, own.id ?? fallback, own["aria-describedby"]);
  const err = () => fieldErrorView(own.error, own.id ?? fallback, lead().describedBy);
  let area!: HTMLTextAreaElement;
  createEffect(on(() => rest.value, () => fitTextArea(area)));
  return (
    <>
      <Show when={lead().introId}>
        {(introId) => (
          <span class="glim-field-intro">
            <span id={introId()} class="glim-eyebrow">
              {own.intro}
            </span>
            <Show when={own.hint}>{(hint) => <InfoBubble tip={hint()} />}</Show>
          </span>
        )}
      </Show>
      <textarea
        data-glim="TextArea"
        aria-label={name()}
        {...rest}
        ref={(el) => {
          area = el;
          if (typeof own.ref === "function") (own.ref as (el: HTMLTextAreaElement) => void)(el);
        }}
        onInput={(e) => {
          fitTextArea(e.currentTarget);
          if (typeof own.onInput === "function") own.onInput(e);
        }}
        id={own.id}
        aria-invalid={err().invalid}
        aria-describedby={err().describedBy}
        class={`${textFieldClass({ width: own.width, mono: own.mono, area: true })} ${own.class ?? ""}`.trim()}
      />
      <FieldErrorLine id={err().errorId} error={own.error} />
    </>
  );
}
