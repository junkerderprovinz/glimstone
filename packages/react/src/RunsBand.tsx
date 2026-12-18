import { RUNS_BAND_HEIGHT, RUNS_TEXT, runsBandView, type RunDayCount, type RunsText } from "@glimstone/core";

export type { RunDayCount } from "@glimstone/core";

// A window of runs at a glance, at the top of a history: how many there were,
// how many failed and when the last one ran, with a column a day where the
// failures sit on top in red and today stands in a frame of its own.

export interface RunsBandProps {
  /** One entry a day, oldest first, up to today. */
  days: readonly RunDayCount[];
  /** When the latest run started, as an ISO time. */
  latest?: string;
  /** `componentText(lang).runs` or the app's own. */
  text?: RunsText;
}

export function RunsBand({ days, latest, text = RUNS_TEXT }: RunsBandProps) {
  const now = new Date();
  const view = runsBandView(days, now, text);
  const sub = [view.failed > 0 && text.failedOf(view.failed), latest && text.last(new Date(latest), now)].filter(Boolean).join(" · ");
  return (
    <div data-glim="RunsBand" className="glim-runs-band">
      <div className="glim-runs-band-head">
        <div className="glim-runs-band-words">
          <span className="glim-runs-band-title">{text.window(view.runs, days.length)}</span>
          {sub && <span className="glim-runs-band-sub">{sub}</span>}
        </div>
        <ul className="glim-runs-band-legend">
          <li data-key="ran">{text.ran}</li>
          <li data-key="failed">{text.failed}</li>
          <li data-key="today">{text.today}</li>
        </ul>
      </div>
      <div className="glim-runs-band-plot">
        <div className="glim-runs-band-chart" style={{ height: RUNS_BAND_HEIGHT }} aria-hidden="true">
          {view.columns.map((c) => (
            <div key={c.day} className="glim-runs-band-day" data-today={c.today ? "" : undefined} data-tip={c.tip}>
              <div className="glim-runs-band-bars">
                {c.failed > 0 && <div className="glim-runs-band-failed" style={{ height: c.failed }} />}
                {c.fine > 0 && <div className="glim-runs-band-fine" style={{ height: c.fine }} />}
                {c.runs === 0 && <div className="glim-runs-band-none" />}
              </div>
            </div>
          ))}
        </div>
        <div className="glim-runs-band-dates" aria-hidden="true">
          {view.columns.map((c) => (
            <div key={c.day} className="glim-runs-band-date">
              {c.label && (
                <span className="glim-runs-band-label" data-align={c.align} data-today={c.today ? "" : undefined}>
                  {c.label}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
