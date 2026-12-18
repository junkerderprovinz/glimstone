<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";
  import type { FieldWidth } from "@glimstone/core";
  import type { FolderWindowSource } from "./FolderWindow.svelte";

  export interface PathFieldProps extends Omit<HTMLInputAttributes, "value" | "type" | "width" | "class"> {
    /** The path, bound with `bind:value`. */
    value: string;
    /** Called with the path as it is typed and as the picker answers. */
    onChange?: (path: string) => void;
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
    glyph?: Snippet;
    /** Shows the button's glyph alone, as it does by itself with less than 20rem of room. */
    compact?: boolean;
    /** Attributes for the button, such as a data hook. */
    buttonAttrs?: Record<string, string>;
    /** Why the path cannot stand, as a line under the field until it is fixed. */
    error?: string;
    /** Classes for the wrapper, which carries the width. */
    class?: string;
    /** The <input>, bound with `bind:ref`. */
    ref?: HTMLInputElement | null;
  }
</script>

<script lang="ts">
  import { tick } from "svelte";
  import { fieldErrorView, fieldWidthClass, PATH_ROOM_PX } from "@glimstone/core";
  import Button from "./Button.svelte";
  import FieldErrorLine from "./FieldErrorLine.svelte";
  import FolderWindow from "./FolderWindow.svelte";
  import { useFieldName } from "./fieldName.js";
  import { IconFolderOpen } from "./glyphs.js";

  // A path to type and a button that asks for one. GlimStone does not know
  // where an app's folders come from: `pick` is the app's own picker and
  // answers with a path, and `folders` lists them for the house folder window
  // instead. The other props of an <input> go to the field.
  let {
    value = $bindable(),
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
    class: className,
    style,
    disabled,
    id,
    "aria-describedby": describedBy,
    ref = $bindable(null),
    ...rest
  }: PathFieldProps = $props();

  const name = useFieldName(() => label);
  const own = $props.id();
  const err = $derived(fieldErrorView(error, id ?? own, describedBy ?? undefined));
  let box: HTMLSpanElement;
  let tight = $state(false);
  // Measured once on mount as well, so the button's look is right before anything reads or paints it.
  $effect(() => {
    tight = box.getBoundingClientRect().width < PATH_ROOM_PX;
    const watcher = new ResizeObserver(([entry]) => (tight = entry!.contentRect.width < PATH_ROOM_PX));
    watcher.observe(box);
    return () => watcher.disconnect();
  });

  function set(path: string) {
    value = path;
    onChange?.(path);
  }

  // The picker's window gives the focus back to the button as it leaves,
  // which in Svelte happens after the answer arrives, so the field waits for it.
  async function take(answer: string | null | undefined) {
    await tick();
    ref?.focus();
    if (!answer) return;
    set(answer);
    onPicked?.(answer);
  }

  let browsing = $state(false);
  async function ask() {
    if (pick) await take(await pick(value));
    else if (folders) browsing = true;
  }
  function browsed(answer: string | null) {
    browsing = false;
    void take(answer);
  }
</script>

<span data-glim="PathField" bind:this={box} class={["glim-path", fieldWidthClass(width), className].filter(Boolean).join(" ")} {style}>
  <input
    spellcheck={false}
    autocomplete="off"
    aria-label={name()}
    {...rest}
    bind:this={ref}
    {id}
    aria-invalid={err.invalid}
    aria-describedby={err.describedBy}
    type="text"
    {value}
    {disabled}
    oninput={(e) => set(e.currentTarget.value)}
    class="glim-input glim-input--mono"
  />
  <Button
    {...buttonAttrs}
    variant="icon"
    label={text.pick}
    labelKey={null}
    glyph={glyph ?? IconFolderOpen}
    compact={compact || tight}
    disabled={!!disabled}
    onClick={ask}
  />
</span>
<FieldErrorLine id={err.errorId} {error} />
{#if browsing && folders}
  <FolderWindow {...folders} path={value} onPick={browsed} onClose={() => browsed(null)} />
{/if}
