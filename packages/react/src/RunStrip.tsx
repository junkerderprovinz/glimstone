import { RUNS_TEXT, runStripMarks, type RunMark, type RunsText } from "@glimstone/core";

export type { RunMark } from "@glimstone/core";

// The last ten runs of a job or a backup as a row of pills, oldest on the left,
// which stands just before the More button of the item's row (ListRow's
// `runs`). One image for a screen reader, named by what it counts.

export interface RunStripProps {
  /** The runs newest first, as a history lists them. The strip shows the last ten. */
  runs: readonly RunMark[];
  /** `componentText(lang).runs` or the app's own. */
  text?: RunsText;
}

export function RunStrip({ runs, text = RUNS_TEXT }: RunStripProps) {
  const marks = runStripMarks(runs);
  return (
    <span data-glim="RunStrip" role="img" aria-label={text.strip(marks)} className="glim-run-strip">
      {marks.map((mark, i) => (
        <span key={i} className="glim-run-pill" data-mark={mark} />
      ))}
    </span>
  );
}
