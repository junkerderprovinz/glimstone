import { For, Show, type JSX } from "solid-js";
import { statusSummaryView, type StatusNeed as CoreStatusNeed, type StatusSummaryTone, type StatusTile as CoreStatusTile } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { IconForward, MarkSvg } from "./glyphs.tsx";

export type { StatusSummaryTone } from "@glimstone/core";
export type StatusNeed = CoreStatusNeed<JSX.Element>;
export type StatusTile = CoreStatusTile<JSX.Element>;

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
  class?: string;
}

export function StatusSummary(props: StatusSummaryProps) {
  const view = () => statusSummaryView(props.tone, props.needs, props.calm);
  const line = () => (
    <div class="glim-status-summary-line">
      <span class="glim-status-summary-mark" aria-hidden="true">
        <MarkSvg mark={view().mark} />
      </span>
      <div>
        <p class="glim-status-summary-title">{props.title}</p>
        <Show when={props.detail}>
          <p class="glim-status-summary-detail">{props.detail}</p>
        </Show>
      </div>
      <Show when={props.action}>
        {(action) => (
          <Button tone="subtle" label={action().label} labelKey={action().labelKey} glyph={action().glyph} disabled={action().disabled} title={action().tip} onClick={() => action().onClick()} />
        )}
      </Show>
    </div>
  );
  if (props.tiles) {
    return (
      <div
        data-glim="StatusSummary"
        data-tone={view().tone}
        class={["glim-status-summary glim-status-summary--tiles glim-card", props.class].filter(Boolean).join(" ")}
      >
        <div class="glim-status-summary-body">
          {line()}
          <Show when={view().tiles.length > 0}>
            <ul class="glim-status-summary-tiles">
              <For each={view().tiles}>
                {(tile) => {
                  const body = () => (
                    <>
                      <span class="glim-status-tile-figure glim-num">{tile.figure}</span>
                      <span class="glim-status-tile-label">{tile.label}</span>
                      <Show when={tile.action} fallback={tile.note && <span class="glim-status-tile-note">{tile.note}</span>}>
                        {(action) => (
                          <span class="glim-status-tile-action">
                            {action().label}
                            <IconForward />
                          </span>
                        )}
                      </Show>
                    </>
                  );
                  return (
                    <li>
                      <Show
                        when={tile.action}
                        fallback={
                          <div class="glim-status-tile" data-tone={tile.tone}>
                            {body()}
                          </div>
                        }
                      >
                        {(action) => (
                          <button type="button" class="glim-status-tile" data-tone={tile.tone} disabled={action().disabled} onClick={() => action().onClick()}>
                            {body()}
                          </button>
                        )}
                      </Show>
                    </li>
                  );
                }}
              </For>
            </ul>
          </Show>
        </div>
      </div>
    );
  }
  return (
    <div data-glim="StatusSummary" data-tone={view().tone} class={props.class ? `glim-status-summary ${props.class}` : "glim-status-summary"}>
      {line()}
      <Show when={view().needs.length > 0}>
        <ul class="glim-card glim-status-summary-needs">
          <For each={view().needs}>
            {(need) => (
              // The whole row leads there. The button is its stop for the keyboard, and a press on it reaches the row.
              <li class="glim-status-summary-need" onClick={() => need.action.disabled || need.action.onClick()}>
                <span class="glim-status-summary-count glim-num" data-tone={need.tone}>
                  {need.count}
                </span>
                <span class="glim-status-summary-label">{need.label}</span>
                <Button tone="subtle" label={need.action.label} labelKey={need.action.labelKey} glyph={need.action.glyph} disabled={need.action.disabled} />
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
