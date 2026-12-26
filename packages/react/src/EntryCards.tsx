import { useId, type ReactNode } from "react";
import { Card } from "./Card.tsx";

/**
 * EntryCards lists entries that each hold several fields, one card per entry,
 * under the card they belong to.
 */
export function EntryCards({ children }: { children: ReactNode }) {
  return (
    <ul data-glim="EntryCards" className="glim-entry-cards">
      {children}
    </ul>
  );
}

/**
 * One entry of EntryCards. Its card draws no badge, so it reads as part of the
 * card above, and its label is a plain line with the entry's own buttons at
 * its end.
 */
export function EntryCard({
  label,
  end,
  hueIndex,
  children,
}: {
  /** The entry's name, which also names its group. */
  label: string;
  /** What belongs to the entry as a whole, such as Remove, at the end of the
   *  label's line. */
  end?: ReactNode;
  /** The hue of the card the entries belong to. */
  hueIndex?: number;
  children: ReactNode;
}) {
  const labelId = useId();
  return (
    <li>
      <Card data-glim="EntryCard" data-glim-label={label} hueIndex={hueIndex}>
        <div role="group" aria-labelledby={labelId} className="glim-entry-body">
          <div className="glim-entry-head">
            <span id={labelId} className="glim-entry-label">
              {label}
            </span>
            {end && <div className="glim-entry-end">{end}</div>}
          </div>
          {children}
        </div>
      </Card>
    </li>
  );
}
