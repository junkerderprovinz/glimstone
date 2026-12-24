import type { ReactNode } from "react";
import { statusSummaryView, type StatusNeed as CoreStatusNeed, type StatusSummaryTone, type StatusTile as CoreStatusTile } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { IconForward, MarkSvg } from "./glyphs.tsx";

export type { StatusSummaryTone } from "@glimstone/core";
export type StatusNeed = CoreStatusNeed<ReactNode>;
export type StatusTile = CoreStatusTile<ReactNode>;

// The state of things at the top of an overview: one sentence with its mark,
// and under it only what wants something from the person, each count with its
// action (rule 33). It takes the place of a grid of tiles that count zeros.
// With `tiles` it is one card, and each count that wants something is a large
// tile beside the sentence.

export interface StatusSummaryProps {
  /** How things stand. A summary that says `ok` while something waits shows the warning's mark. */
  tone: StatusSummaryTone;
  /** The one sentence, such as "Documents needs a look" or "All is well". */
  title: string;
  /** A quiet line under it, such as when the last run was and when the next one is. */
  detail?: string;
  /** The one place that holds everything the sentence is about, such as the Instances page, as a quiet button at its end. */
  action?: StatusNeed["action"];
  /** What waits for the person. A count of zero is left out, and with none the sentence stands alone. */
  needs?: StatusNeed[];
  /** Draws the summary as one card with a large tile for each need beside the sentence, for an overview whose few counts are its point. */
  tiles?: boolean;
  /** The tiles that stand while nothing waits, such as how many jobs are in order and when the last run ended. */
  calm?: StatusTile[];
  className?: string;
}

export function StatusSummary({ tone, title, detail, action, needs, tiles = false, calm, className }: StatusSummaryProps) {
  const view = statusSummaryView(tone, needs, calm);
  const line = (
    <div className="glim-status-summary-line">
      <span className="glim-status-summary-mark" aria-hidden="true">
        <MarkSvg mark={view.mark} />
      </span>
      <div>
        <p className="glim-status-summary-title">{title}</p>
        {detail && <p className="glim-status-summary-detail">{detail}</p>}
      </div>
      {action && <Button tone="subtle" label={action.label} labelKey={action.labelKey} glyph={action.glyph} disabled={action.disabled} title={action.tip} onClick={action.onClick} />}
    </div>
  );
  if (tiles) {
    return (
      <div
        data-glim="StatusSummary"
        data-tone={view.tone}
        className={["glim-status-summary glim-status-summary--tiles glim-card", className].filter(Boolean).join(" ")}
      >
        <div className="glim-status-summary-body">
          {line}
          {view.tiles.length > 0 && (
            <ul className="glim-status-summary-tiles">
              {view.tiles.map((tile) => {
                const body = (
                  <>
                    <span className="glim-status-tile-figure glim-num">{tile.figure}</span>
                    <span className="glim-status-tile-label">{tile.label}</span>
                    {tile.action ? (
                      <span className="glim-status-tile-action">
                        {tile.action.label}
                        <IconForward />
                      </span>
                    ) : (
                      tile.note && <span className="glim-status-tile-note">{tile.note}</span>
                    )}
                  </>
                );
                return (
                  <li key={tile.label}>
                    {tile.action ? (
                      <button type="button" className="glim-status-tile" data-tone={tile.tone} disabled={tile.action.disabled} onClick={tile.action.onClick}>
                        {body}
                      </button>
                    ) : (
                      <div className="glim-status-tile" data-tone={tile.tone}>
                        {body}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    );
  }
  return (
    <div data-glim="StatusSummary" data-tone={view.tone} className={className ? `glim-status-summary ${className}` : "glim-status-summary"}>
      {line}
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
