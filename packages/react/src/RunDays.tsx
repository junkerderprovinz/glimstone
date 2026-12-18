import { useState } from "react";
import { RUNS_TEXT, runDayGroups, type RunEntry, type RunsText } from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { IconExpand } from "./glyphs.tsx";

export type { RunEntry, RunPart, RunState } from "@glimstone/core";

// A history of runs as one list a day under the day's name, newest first. A run
// that changed something or went wrong has a row of its own, and on a busy day
// the quiet ones fold into one row that opens on a press.

export interface RunDaysProps {
  /** The runs newest first. */
  runs: readonly RunEntry[];
  /** Hears the run pressed, to show it in full. */
  onOpen?: (run: RunEntry) => void;
  /** Puts an empty today first while nothing has run yet. Leave it off for a list narrowed by a search, where an empty today says nothing. */
  withToday?: boolean;
  /** `componentText(lang).runs` or the app's own. */
  text?: RunsText;
}

export function RunDays({ runs, onOpen, withToday = false, text = RUNS_TEXT }: RunDaysProps) {
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const now = new Date();
  const toggle = (key: string) =>
    setOpened((was) => {
      const next = new Set(was);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  return (
    <div data-glim="RunDays" className="glim-run-days">
      {runDayGroups(runs, now, { withToday }).map((day) => {
        const head = text.day(day.date, now);
        const open = opened.has(day.key);
        return (
          <section key={day.key} className="glim-run-day">
            <h3 className="glim-run-day-head">
              <span className="glim-run-day-name">{head.name}</span>
              <span className="glim-run-day-date">{head.date}</span>
              {day.runs.length > 0 && <span className="glim-run-day-total glim-num">{text.runs(day.runs.length)}</span>}
            </h3>
            {day.runs.length === 0 ? (
              <p className="glim-run-day-empty">{text.nothingToday}</p>
            ) : (
              <ul className="glim-run-day-list">
                {day.shown.map((run) => (
                  <RunRow key={run.id} run={run} text={text} onOpen={onOpen} />
                ))}
                {day.folds && (
                  <li>
                    <button type="button" className="glim-run-fold" aria-expanded={open} onClick={() => toggle(day.key)}>
                      <span className="glim-run-fold-dot" aria-hidden="true" />
                      <span className="glim-run-fold-words">{day.shown.length ? text.moreQuiet(day.quiet.length) : text.allQuiet(day.quiet.length)}</span>
                      <span className="glim-run-fold-toggle">
                        {open ? text.hide : text.show}
                        <IconExpand />
                      </span>
                    </button>
                  </li>
                )}
                {day.folds && open && day.quiet.map((run) => <RunRow key={run.id} run={run} text={text} onOpen={onOpen} />)}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function RunRow({ run, text, onOpen }: { run: RunEntry; text: RunsText; onOpen?: (run: RunEntry) => void }) {
  return (
    <li>
      <button type="button" className="glim-run-row" onClick={() => onOpen?.(run)}>
        <span className={run.state === "running" ? "glim-run-row-dot glim-live" : "glim-run-row-dot"} data-state={run.state} aria-hidden="true" />
        <span className="glim-run-row-name">{run.name}</span>
        <span className="glim-run-row-summary">
          {run.failure ? (
            <span className="glim-run-row-failure">{run.failure}</span>
          ) : (
            <>
              {run.state === "running" && (
                <Badge tone="active" className="glim-live">
                  {text.running}
                </Badge>
              )}
              {run.state === "stopped" && <Badge tone="neutral">{text.stopped}</Badge>}
              {!run.parts?.length && run.state !== "running" && run.state !== "stopped" && <span>{text.unchanged}</span>}
              {run.parts?.map((part, i) => (
                <span key={part.text} className="glim-run-part">
                  {i > 0 && <span aria-hidden="true">· </span>}
                  <span className={part.warn ? "glim-run-part--warn" : undefined}>{part.text}</span>
                </span>
              ))}
            </>
          )}
        </span>
        <span className="glim-run-row-took glim-num">{run.took}</span>
        <span className="glim-run-row-time glim-num">{text.clock(new Date(run.started))}</span>
      </button>
    </li>
  );
}
