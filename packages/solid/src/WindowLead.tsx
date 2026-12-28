import { Show, type JSX } from "solid-js";
import { InfoBubble } from "./InfoBubble.tsx";

// The head of a window that asks: the picture on its band, the question under
// it with its (i), and one quieter line. A picture that stands for the title
// (`named`) leaves the heading to screen readers and the (i) to the line.
export function WindowLead(props: { id: string; subId?: string; picture: JSX.Element; named?: boolean; title: JSX.Element; sub?: string; hint?: string }) {
  return (
    <>
      <div class="glim-window-picture" aria-hidden="true">
        {props.picture}
      </div>
      <div class="glim-window-ask">
        <div class="glim-window-question-row">
          <h2 id={props.id} class={`glim-window-question${props.named ? " glim-window-question--drawn" : ""}`}>
            {props.title}
          </h2>
          <Show when={!props.named && props.hint}>{(tip) => <InfoBubble tip={tip()} />}</Show>
        </div>
        <Show when={props.sub}>
          <p id={props.subId} class="glim-window-sub">
            {props.sub}
            <Show when={props.named && props.hint}>
              {(tip) => (
                <span class="glim-window-sub-hint">
                  <InfoBubble tip={tip()} />
                </span>
              )}
            </Show>
          </p>
        </Show>
      </div>
    </>
  );
}
