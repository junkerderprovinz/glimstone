import { For, Show, type JSX } from "solid-js";
import { statusSummaryView, type StatusNeed as CoreStatusNeed, type StatusSummaryTone } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { MarkSvg } from "./glyphs.tsx";

export type { StatusSummaryTone } from "@glimstone/core";
export type StatusNeed = CoreStatusNeed<JSX.Element>;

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
  class?: string;
}

export function StatusSummary(props: StatusSummaryProps) {
  const view = () => statusSummaryView(props.tone, props.needs);
  return (
    <div data-glim="StatusSummary" data-tone={view().tone} class={props.class ? `glim-status-summary ${props.class}` : "glim-status-summary"}>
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
      </div>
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
