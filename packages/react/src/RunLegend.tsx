import { RUNS_TEXT, runLegendMarks, type RunsText } from "@glimstone/core";

export interface RunLegendProps {
  /** Names the grey of a stopped run too, for a list where one of the strips shows one. */
  stopped?: boolean;
  text?: RunsText;
}

/** What the strip's colours mean, with its order at the far end. */
export function RunLegend({ stopped = false, text = RUNS_TEXT }: RunLegendProps) {
  return (
    <div data-glim="RunLegend" className="glim-run-legend">
      {runLegendMarks(stopped).map((mark) => (
        <span key={mark} className="glim-run-legend-item">
          <span className="glim-run-pill" data-mark={mark} aria-hidden="true" />
          {text.marks[mark]}
        </span>
      ))}
      <span className="glim-run-legend-order">{text.order}</span>
    </div>
  );
}
