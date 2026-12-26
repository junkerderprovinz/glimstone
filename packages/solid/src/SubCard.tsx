import { children, createUniqueId, Show, type JSX } from "solid-js";
import { InfoBubble } from "./InfoBubble.tsx";

/**
 * A titled group inside a card or a window, filled with cards and lying on
 * the card without them. It takes the place of a fold-out, so nothing hides
 * behind a click.
 */
export function SubCard(props: {
  /** The group's name, a title above its content. */
  title?: string;
  /** One line on what the group does, drawn as an "(i)" beside the title. */
  hint?: string;
  /** What belongs to the whole group, such as a switch, at the end of the
   *  title's line. */
  end?: JSX.Element;
  children: JSX.Element;
}) {
  const titleId = createUniqueId();
  const end = children(() => props.end);
  return (
    <section
      data-glim="SubCard"
      data-glim-title={props.title}
      class={`glim-subcard${props.title ? " glim-subcard--titled" : ""}`}
      aria-labelledby={props.title ? titleId : undefined}
    >
      {/* The id is on the words alone, or the bubble's text would join the
          group's name. */}
      <Show when={props.title || end()}>
        <div class="glim-subcard-head">
          <Show when={props.title}>
            <h3 class="glim-subcard-title">
              <span id={titleId}>{props.title}</span>
              <Show when={props.hint}>{(hint) => <InfoBubble tip={hint()} />}</Show>
            </h3>
          </Show>
          <Show when={end()}>
            <div class="glim-subcard-end">{end()}</div>
          </Show>
        </div>
      </Show>
      {props.children}
    </section>
  );
}
