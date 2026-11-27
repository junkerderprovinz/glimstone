import type { ReactNode } from "react";
import { statusSummaryView, type StatusNeed as CoreStatusNeed, type StatusSummaryTone } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { MarkSvg } from "./glyphs.tsx";

export type { StatusSummaryTone } from "@glimstone/core";
export type StatusNeed = CoreStatusNeed<ReactNode>;

// The state of things at the top of an overview: one sentence with its mark,
// and under it only what wants something from the person, each count with its
// action (rule 33). It takes the place of a grid of tiles that count zeros.

export interface StatusSummaryProps {
  /** How things stand. A summary that says `ok` while something waits shows the warning's mark. */
  tone: StatusSummaryTone;
  /** The one sentence, such as "Documents needs a look" or "All is well". */
  title: string;
  /** A quiet line under it, such as when the last run was and when the next one is. */
  detail?: string;
  /** What waits for the person. A count of zero is left out, and with none the sentence stands alone. */
  needs?: StatusNeed[];
  className?: string;
}

export function StatusSummary({ tone, title, detail, needs, className }: StatusSummaryProps) {
  const view = statusSummaryView(tone, needs);
  return (
    <div data-glim="StatusSummary" data-tone={view.tone} className={className ? `glim-status-summary ${className}` : "glim-status-summary"}>
      <div className="glim-status-summary-line">
        <span className="glim-status-summary-mark" aria-hidden="true">
          <MarkSvg mark={view.mark} />
        </span>
        <div>
          <p className="glim-status-summary-title">{title}</p>
          {detail && <p className="glim-status-summary-detail">{detail}</p>}
        </div>
      </div>
      {view.needs.length > 0 && (
        <ul className="glim-card glim-status-summary-needs">
          {view.needs.map((need) => (
            // The whole row leads there. The button is its stop for the keyboard, and a press on it reaches the row.
            <li key={need.label} className="glim-status-summary-need" onClick={() => need.action.disabled || need.action.onClick()}>
              <span className="glim-status-summary-count glim-num" data-tone={need.tone}>
                {need.count}
              </span>
              <span className="glim-status-summary-label">{need.label}</span>
              <Button tone="subtle" label={need.action.label} labelKey={need.action.labelKey} glyph={need.action.glyph} disabled={need.action.disabled} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
