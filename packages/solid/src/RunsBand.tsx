import { For, mergeProps, Show } from "solid-js";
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

export function RunsBand(props: RunsBandProps) {
  const own = mergeProps({ text: RUNS_TEXT }, props);
  const band = () => {
    const now = new Date();
    const view = runsBandView(own.days, now, own.text);
    const sub = [view.failed > 0 && own.text.failedOf(view.failed), own.latest && own.text.last(new Date(own.latest), now)].filter(Boolean).join(" · ");
    return { view, sub };
  };
  return (
    <div data-glim="RunsBand" class="glim-runs-band">
      <div class="glim-runs-band-head">
        <div class="glim-runs-band-words">
          <span class="glim-runs-band-title">{own.text.window(band().view.runs, own.days.length)}</span>
          <Show when={band().sub}>
            <span class="glim-runs-band-sub">{band().sub}</span>
          </Show>
        </div>
        <ul class="glim-runs-band-legend">
          <li data-key="ran">{own.text.ran}</li>
          <li data-key="failed">{own.text.failed}</li>
          <li data-key="today">{own.text.today}</li>
        </ul>
      </div>
      <div class="glim-runs-band-plot">
        <div class="glim-runs-band-chart" style={{ height: `${RUNS_BAND_HEIGHT}px` }} aria-hidden="true">
          <For each={band().view.columns}>
            {(c) => (
              <div class="glim-runs-band-day" data-today={c.today ? "" : undefined} data-tip={c.tip}>
                <div class="glim-runs-band-bars">
                  <Show when={c.failed > 0}>
                    <div class="glim-runs-band-failed" style={{ height: `${c.failed}px` }} />
                  </Show>
                  <Show when={c.fine > 0}>
                    <div class="glim-runs-band-fine" style={{ height: `${c.fine}px` }} />
                  </Show>
                  <Show when={c.runs === 0}>
                    <div class="glim-runs-band-none" />
                  </Show>
                </div>
              </div>
            )}
          </For>
        </div>
        <div class="glim-runs-band-dates" aria-hidden="true">
          <For each={band().view.columns}>
            {(c) => (
              <div class="glim-runs-band-date">
                <Show when={c.label}>
                  <span class="glim-runs-band-label" data-align={c.align} data-today={c.today ? "" : undefined}>
                    {c.label}
                  </span>
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
