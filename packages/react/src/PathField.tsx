import { useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { flushSync } from "react-dom";
import { fieldErrorView, fieldWidthClass, PATH_ROOM_PX, type FieldWidth } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { FolderWindow, type FolderWindowSource } from "./FolderWindow.tsx";
import { FieldErrorLine } from "./fieldErrorLine.tsx";
import { useFieldName } from "./fieldName.ts";
import { IconFolderOpen } from "./glyphs.tsx";

// A path to type and a button that asks for one. GlimStone does not know where
// an app's folders come from: `pick` is the app's own picker and answers with
// a path, and `folders` lists them for the house folder window instead. The
// other props of an <input> go to the field.

export interface PathFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "width"> {
  value: string;
  /** Called with the path as it is typed and as the picker answers. */
  onChange: (path: string) => void;
  /** Handed the path in the field. Answers with a path, or with nothing when the person left. */
  pick?: (current: string) => string | null | undefined | Promise<string | null | undefined>;
  /** Lists the app's folders for the folder window, which the button opens at the field's path when there is no pick. */
  folders?: FolderWindowSource;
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
  folders,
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
  const [browsing, setBrowsing] = useState(false);
  // What the folder window answered, taken once it is gone: as it goes it
  // hands the focus back to the button, and the field takes it after that.
  const browsed = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (browsing || browsed.current === undefined) return;
    const answer = browsed.current;
    browsed.current = undefined;
    take(answer);
  }, [browsing]);
  // Measured before the first paint and applied before the one a new width comes
  // with, so a narrow field never shows its button wide for a frame.
  useLayoutEffect(() => {
    const el = box.current!;
    setTight(el.getBoundingClientRect().width < PATH_ROOM_PX);
    const watcher = new ResizeObserver(([entry]) => flushSync(() => setTight(entry!.contentRect.width < PATH_ROOM_PX)));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  function take(answer: string | null | undefined) {
    own.current?.focus();
    if (!answer) return;
    onChange(answer);
    onPicked?.(answer);
  }

  async function ask() {
    if (pick) take(await pick(value));
    else if (folders) setBrowsing(true);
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
      {browsing && folders && (
        <FolderWindow
          {...folders}
          path={value}
          onPick={(path) => {
            browsed.current = path;
            setBrowsing(false);
          }}
          onClose={() => {
            browsed.current = null;
            setBrowsing(false);
          }}
        />
      )}
    </>
  );
}
