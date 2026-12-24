import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

// The rows of a card or a window, one below the other with one gap, or in two
// columns. The rows stand directly inside it.

export interface FieldRowGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** The FieldRows. */
  children: ReactNode;
  /** Rows side by side. A `wide` row spans both columns. */
  columns?: 1 | 2;
  className?: string;
}

export function FieldRowGroup({ children, columns, className, style, ...rest }: FieldRowGroupProps) {
  return (
    <div data-glim="FieldRowGroup" {...rest} style={columns ? ({ ...style, "--field-columns": columns } as CSSProperties) : style} className={className ? `glim-field-row-group ${className}` : "glim-field-row-group"}>
      {children}
    </div>
  );
}
