<script lang="ts" module>
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import type { FieldWidth } from "@glimstone/core";

  export interface TextAreaProps extends Omit<HTMLTextareaAttributes, "class"> {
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
    /** The <textarea>, bound with `bind:ref`. */
    ref?: HTMLTextAreaElement | null;
  }
</script>

<script lang="ts">
  import { fieldErrorView, fieldIntroView, fitTextArea, textFieldClass } from "@glimstone/core";
  import FieldErrorLine from "./FieldErrorLine.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import { useFieldName } from "./fieldName.js";

  // A few lines of text in the look of a TextField, bound with `bind:value`.
  // The other props of a <textarea> go to the element.
  let {
    label,
    mono,
    width,
    intro,
    hint,
    error,
    class: className,
    id,
    "aria-describedby": describedBy,
    oninput,
    value = $bindable(),
    ref = $bindable(null),
    ...rest
  }: TextAreaProps = $props();

  const name = useFieldName(() => label);
  const own = $props.id();
  const lead = $derived(fieldIntroView(intro, id ?? own, describedBy ?? undefined));
  const err = $derived(fieldErrorView(error, id ?? own, lead.describedBy));

  $effect(() => {
    void value;
    fitTextArea(ref);
  });
</script>

{#if lead.introId}
  <span class="glim-field-intro">
    <span id={lead.introId} class="glim-eyebrow">{intro}</span>
    {#if hint}<InfoBubble tip={hint} />{/if}
  </span>
{/if}
<textarea
  data-glim="TextArea"
  aria-label={name()}
  {...rest}
  bind:this={ref}
  bind:value
  oninput={(e) => {
    fitTextArea(e.currentTarget);
    oninput?.(e);
  }}
  {id}
  aria-invalid={err.invalid}
  aria-describedby={err.describedBy}
  class={`${textFieldClass({ width, mono, area: true })} ${className ?? ""}`.trim()}
></textarea>
<FieldErrorLine id={err.errorId} {error} />
