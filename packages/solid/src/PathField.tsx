import { createSignal, createUniqueId, mergeProps, onCleanup, onMount, Show, splitProps, type JSX } from "solid-js";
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

export interface PathFieldProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "width" | "class" | "ref"> {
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
  glyph?: JSX.Element;
  /** Shows the button's glyph alone, as it does by itself with less than 20rem of room. */
  compact?: boolean;
  /** Attributes for the button, such as a data hook. */
  buttonAttrs?: Record<string, string>;
  /** Why the path cannot stand, as a line under the field until it is fixed. */
  error?: string;
  /** Classes for the wrapper, which carries the width. */
  class?: string;
  ref?: HTMLInputElement | ((el: HTMLInputElement) => void);
}

export function PathField(props: PathFieldProps) {
  const merged = mergeProps({ text: { pick: "Choose" }, compact: false }, props);
  const [own, rest] = splitProps(merged, [
    "value", "onChange", "pick", "folders", "onPicked", "label", "width", "text", "glyph", "compact", "buttonAttrs", "error", "class", "style", "disabled", "id", "aria-describedby", "ref",
  ]);
  const name = useFieldName(() => own.label);
  const fallback = createUniqueId();
  const err = () => fieldErrorView(own.error, own.id ?? fallback, own["aria-describedby"]);
  const [tight, setTight] = createSignal(false);
  let input!: HTMLInputElement;
  let box!: HTMLSpanElement;
  // Measured once on mount as well, so the button's look is right before anything reads or paints it.
  onMount(() => {
    setTight(box.getBoundingClientRect().width < PATH_ROOM_PX);
    const watcher = new ResizeObserver(([entry]) => setTight(entry!.contentRect.width < PATH_ROOM_PX));
    watcher.observe(box);
    onCleanup(() => watcher.disconnect());
  });

  function take(answer: string | null | undefined) {
    input.focus();
    if (!answer) return;
    own.onChange(answer);
    own.onPicked?.(answer);
  }

  const [browsing, setBrowsing] = createSignal(false);
  async function ask() {
    if (own.pick) take(await own.pick(own.value));
    else if (own.folders) setBrowsing(true);
  }
  // As it goes the window hands the focus back to the button, so the field takes it after that.
  function browsed(answer: string | null) {
    setBrowsing(false);
    queueMicrotask(() => take(answer));
  }

  return (
    <>
      <span data-glim="PathField" ref={box} class={["glim-path", fieldWidthClass(own.width), own.class].filter(Boolean).join(" ")} style={own.style}>
        <input
          spellcheck={false}
          autocomplete="off"
          aria-label={name()}
          {...rest}
          id={own.id}
          aria-invalid={err().invalid}
          aria-describedby={err().describedBy}
          ref={(el) => {
            input = el;
            if (typeof own.ref === "function") own.ref(el);
          }}
          type="text"
          value={own.value}
          disabled={own.disabled}
          onInput={(e) => own.onChange(e.currentTarget.value)}
          class="glim-input glim-input--mono"
        />
        <Button
          {...own.buttonAttrs}
          variant="icon"
          label={own.text.pick}
          labelKey={null}
          glyph={own.glyph ?? <IconFolderOpen />}
          compact={own.compact || tight()}
          disabled={own.disabled}
          onClick={ask}
        />
      </span>
      <FieldErrorLine id={err().errorId} error={own.error} />
      <Show when={browsing() && own.folders}>
        {(folders) => <FolderWindow {...folders()} path={own.value} onPick={browsed} onClose={() => browsed(null)} />}
      </Show>
    </>
  );
}
