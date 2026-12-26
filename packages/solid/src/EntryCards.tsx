import { children, createUniqueId, Show, type JSX } from "solid-js";
import { Card } from "./Card.tsx";

/**
 * EntryCards lists entries that each hold several fields, one card per entry,
 * under the card they belong to.
 */
export function EntryCards(props: { children: JSX.Element }) {
  return (
    <ul data-glim="EntryCards" class="glim-entry-cards">
      {props.children}
    </ul>
  );
}

/**
 * One entry of EntryCards. Its card draws no badge, so it reads as part of the
 * card above, and its label is a plain line with the entry's own buttons at
 * its end.
 */
export function EntryCard(props: {
  /** The entry's name, which also names its group. */
  label: string;
  /** What belongs to the entry as a whole, such as Remove, at the end of the
   *  label's line. */
  end?: JSX.Element;
  /** The hue of the card the entries belong to. */
  hueIndex?: number;
  children: JSX.Element;
}) {
  const labelId = createUniqueId();
  const end = children(() => props.end);
  return (
    <li>
      <Card data-glim="EntryCard" data-glim-label={props.label} hueIndex={props.hueIndex}>
        <div role="group" aria-labelledby={labelId} class="glim-entry-body">
          <div class="glim-entry-head">
            <span id={labelId} class="glim-entry-label">
              {props.label}
            </span>
            <Show when={end()}>
              <div class="glim-entry-end">{end()}</div>
            </Show>
          </div>
          {props.children}
        </div>
      </Card>
    </li>
  );
}
