<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  export interface FieldRowGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "style" | "children"> {
    /** The FieldRows. */
    children: Snippet;
    /** Rows side by side. A `wide` row spans both columns. */
    columns?: 1 | 2;
    class?: string;
    style?: string;
  }
</script>

<script lang="ts">
  // The rows of a card or a window, one below the other with one gap, or in two
  // columns. The rows stand directly inside it.
  let { children, columns, class: className, style, ...rest }: FieldRowGroupProps = $props();
</script>

<div
  data-glim="FieldRowGroup"
  {...rest}
  style={columns ? [style, `--field-columns: ${columns}`].filter(Boolean).join("; ") : style}
  class={className ? `glim-field-row-group ${className}` : "glim-field-row-group"}
>
  {@render children()}
</div>
