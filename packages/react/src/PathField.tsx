import { useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { fieldErrorView, fieldWidthClass, PATH_ROOM_PX, type FieldWidth } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { FieldErrorLine } from "./fieldErrorLine.tsx";
import { useFieldName } from "./fieldName.ts";
import { IconFolderOpen } from "./glyphs.tsx";

// A path to type and a button that asks the app for one. GlimStone does not
// know where an app's folders come from, so `pick` is the app's own: it opens
// whatever it opens and answers with a path. The other props of an <input> go
// to the field.

export interface PathFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "width"> {
  value: string;
  /** Called with the path as it is typed and as the picker answers. */
  onChange: (path: string) => void;
  /** Handed the path in the field. Answers with a path, or with nothing when the person left. */
  pick: (current: string) => string | null | undefined | Promise<string | null | undefined>;
  /** Called with a path the picker answered with, after onChange. */
  onPicked?: (path: string) => void;
  /** The accessible name. Inside a FieldRow the row gives it. */
  label?: string;
  width?: FieldWidth;
  /** The button's words. */
  text?: { pick: string };
  /** The button's glyph, an open folder unless set, such as a file for a picker of files. */
  glyph?: ReactNode;
  /** Shows the button's glyph alone, as it does by itself with less than 20rem of room. */
  compact?: boolean;
  /** Attributes for the button, such as a data hook. */
  buttonAttrs?: Record<string, string>;
  /** Why the path cannot stand, as a line under the field until it is fixed. */
  error?: string;
  /** Classes for the wrapper, which carries the width. */
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

export function PathField({
  value,
  onChange,
  pick,
  onPicked,
  label,
  width,
  text = { pick: "Choose" },
  glyph,
  compact = false,
  buttonAttrs,
  error,
  className,
  style,
  disabled,
  id,
  "aria-describedby": describedBy,
  ref,
  ...rest
}: PathFieldProps) {
  const name = useFieldName(label);
  const fallback = useId();
  const err = fieldErrorView(error, id ?? fallback, describedBy);
  const own = useRef<HTMLInputElement | null>(null);
  const box = useRef<HTMLSpanElement>(null);
  const [tight, setTight] = useState(false);
  // Measured before the first paint as well, so a narrow field never shows its button wide for a frame.
  useLayoutEffect(() => {
    const el = box.current!;
    setTight(el.getBoundingClientRect().width < PATH_ROOM_PX);
    const watcher = new ResizeObserver(([entry]) => setTight(entry!.contentRect.width < PATH_ROOM_PX));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  async function ask() {
    const answer = await pick(value);
    own.current?.focus();
    if (!answer) return;
    onChange(answer);
    onPicked?.(answer);
  }

  return (
    <>
      <span data-glim="PathField" ref={box} className={["glim-path", fieldWidthClass(width), className].filter(Boolean).join(" ")} style={style}>
        <input
          spellCheck={false}
          autoComplete="off"
          aria-label={name}
          {...rest}
          id={id}
          aria-invalid={err.invalid}
          aria-describedby={err.describedBy}
          ref={(el) => {
            own.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="glim-input glim-input--mono"
        />
        <Button {...buttonAttrs} variant="icon" label={text.pick} labelKey={null} glyph={glyph ?? <IconFolderOpen />} compact={compact || tight} disabled={disabled} onClick={ask} />
      </span>
      <FieldErrorLine id={err.errorId} error={error} />
    </>
  );
}
