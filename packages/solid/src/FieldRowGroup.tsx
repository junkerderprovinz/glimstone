import { splitProps, type JSX } from "solid-js";

// The rows of a card or a window, one below the other with one gap, or in two
// columns. The rows stand directly inside it.

export interface FieldRowGroupProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "style"> {
  /** The FieldRows. */
  children: JSX.Element;
  /** Rows side by side. A `wide` row spans both columns. */
  columns?: 1 | 2;
  class?: string;
  style?: JSX.CSSProperties;
}

export function FieldRowGroup(props: FieldRowGroupProps) {
  const [own, rest] = splitProps(props, ["children", "columns", "class", "style"]);
  return (
    <div
      data-glim="FieldRowGroup"
      {...rest}
      style={own.columns ? { ...own.style, "--field-columns": String(own.columns) } : own.style}
      class={own.class ? `glim-field-row-group ${own.class}` : "glim-field-row-group"}
    >
      {own.children}
    </div>
  );
}
