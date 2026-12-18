import { For, mergeProps } from "solid-js";
import { RUNS_TEXT, runLegendMarks, type RunsText } from "@glimstone/core";

export interface RunLegendProps {
  /** Names the grey of a stopped run too, for a list where one of the strips shows one. */
  stopped?: boolean;
  text?: RunsText;
}

/** What the strip's colours mean, with its order at the far end. */
export function RunLegend(props: RunLegendProps) {
  const own = mergeProps({ stopped: false, text: RUNS_TEXT }, props);
  return (
    <div data-glim="RunLegend" class="glim-run-legend">
      <For each={runLegendMarks(own.stopped)}>
        {(mark) => (
          <span class="glim-run-legend-item">
            <span class="glim-run-pill" data-mark={mark} aria-hidden="true" />
            {own.text.marks[mark]}
          </span>
        )}
      </For>
      <span class="glim-run-legend-order">{own.text.order}</span>
    </div>
  );
}
