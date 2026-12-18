import { createSignal, For, mergeProps, Show } from "solid-js";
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

export function RunDays(props: RunDaysProps) {
  const own = mergeProps({ withToday: false, text: RUNS_TEXT }, props);
  const [opened, setOpened] = createSignal<ReadonlySet<string>>(new Set());
  const days = () => {
    const now = new Date();
    return runDayGroups(own.runs, now, { withToday: own.withToday }).map((day) => ({ ...day, head: own.text.day(day.date, now) }));
  };
  const toggle = (key: string) =>
    setOpened((was) => {
      const next = new Set(was);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  const row = (run: RunEntry) => <RunRow run={run} text={own.text} onOpen={own.onOpen} />;
  return (
    <div data-glim="RunDays" class="glim-run-days">
      <For each={days()}>
        {(day) => (
          <section class="glim-run-day">
            <h3 class="glim-run-day-head">
              <span class="glim-run-day-name">{day.head.name}</span>
              <span class="glim-run-day-date">{day.head.date}</span>
              <Show when={day.runs.length > 0}>
                <span class="glim-run-day-total glim-num">{own.text.runs(day.runs.length)}</span>
              </Show>
            </h3>
            <Show when={day.runs.length > 0} fallback={<p class="glim-run-day-empty">{own.text.nothingToday}</p>}>
              <ul class="glim-run-day-list">
                <For each={day.shown}>{row}</For>
                <Show when={day.folds}>
                  <li>
                    <button type="button" class="glim-run-fold" aria-expanded={opened().has(day.key)} onClick={() => toggle(day.key)}>
                      <span class="glim-run-fold-dot" aria-hidden="true" />
                      <span class="glim-run-fold-words">{day.shown.length ? own.text.moreQuiet(day.quiet.length) : own.text.allQuiet(day.quiet.length)}</span>
                      <span class="glim-run-fold-toggle">
                        {opened().has(day.key) ? own.text.hide : own.text.show}
                        <IconExpand />
                      </span>
                    </button>
                  </li>
                  <Show when={opened().has(day.key)}>
                    <For each={day.quiet}>{row}</For>
                  </Show>
                </Show>
              </ul>
            </Show>
          </section>
        )}
      </For>
    </div>
  );
}

function RunRow(props: { run: RunEntry; text: RunsText; onOpen?: (run: RunEntry) => void }) {
  const state = () => props.run.state;
  return (
    <li>
      <button type="button" class="glim-run-row" onClick={() => props.onOpen?.(props.run)}>
        <span class={state() === "running" ? "glim-run-row-dot glim-live" : "glim-run-row-dot"} data-state={state()} aria-hidden="true" />
        <span class="glim-run-row-name">{props.run.name}</span>
        <span class="glim-run-row-summary">
          <Show when={!props.run.failure} fallback={<span class="glim-run-row-failure">{props.run.failure}</span>}>
            <Show when={state() === "running"}>
              <Badge tone="active" class="glim-live">
                {props.text.running}
              </Badge>
            </Show>
            <Show when={state() === "stopped"}>
              <Badge tone="neutral">{props.text.stopped}</Badge>
            </Show>
            <Show when={!props.run.parts?.length && state() !== "running" && state() !== "stopped"}>
              <span>{props.text.unchanged}</span>
            </Show>
            <For each={props.run.parts}>
              {(part, i) => (
                <span class="glim-run-part">
                  <Show when={i() > 0}>
                    <span aria-hidden="true">· </span>
                  </Show>
                  <span class={part.warn ? "glim-run-part--warn" : undefined}>{part.text}</span>
                </span>
              )}
            </For>
          </Show>
        </span>
        <span class="glim-run-row-took glim-num">{props.run.took}</span>
        <span class="glim-run-row-time glim-num">{props.text.clock(new Date(props.run.started))}</span>
      </button>
    </li>
  );
}
