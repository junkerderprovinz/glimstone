import { children, Show, splitProps, type JSX } from "solid-js";
import { hueVars } from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { css } from "./style.ts";

/**
 * The surface everything else sits on, and the one place a section heading is
 * drawn.
 *
 * The heading stands in a filled badge that straddles the card's top edge, so
 * the box is `relative` for the notch to resolve against this card. The `hint`
 * bubble rides in the badge beside the heading, whose name stays the title. With a
 * `hueIndex` the card sets `--accent` once for everything inside it, so no button
 * has to derive the hue itself. A nested card drops its surface and side padding
 * but keeps its top padding, which the heading notch pokes into.
 *
 * A card with neither `title` nor `hint` draws no heading.
 */
export function Card(props: {
  /** The section name. Omit it where a control inside already carries the same
   *  name; the badge still renders to keep the card's hue notch. */
  title?: string;
  /** Takes the title's place in the notch with markup, such as an unsaved dot. */
  drawn?: JSX.Element;
  /** One line saying what this whole card does, drawn as an "(i)" beside the
   *  title. */
  hint?: string;
  /** One control for the whole card, such as an icon button or a status
   *  badge, at the end of the top edge level with the notch. */
  action?: JSX.Element;
  children: JSX.Element;
  /** This card's position in the rainbow, counted across the cards visible on
   *  the active tab. Omit it for a tab's only card. */
  hueIndex?: number;
  /** This card sits inside another card that already provides the surface and
   *  the padding. */
  nested?: boolean;
  /** Data attributes for the box, so a component built on the card can name itself. */
  [data: `data-${string}`]: string | undefined;
}) {
  const [own, data] = splitProps(props, ["title", "drawn", "hint", "action", "children", "hueIndex", "nested"]);
  const drawn = children(() => own.drawn);
  const action = children(() => own.action);
  return (
    <div
      data-glim="Card"
      data-glim-title={own.title}
      {...data}
      class={`glim-panel glim-notch-card${own.nested ? " glim-panel--nested" : ""}${own.hueIndex !== undefined ? " glim-hue" : ""}`}
      style={own.hueIndex !== undefined ? css(hueVars(own.hueIndex)) : undefined}
    >
      <Show when={own.title || drawn() || own.hint}>
        <div class="glim-panel-heading">
          <Badge as="div" tone="heading" size="heading" wrap hueIndex={own.hueIndex}>
            <Show when={drawn() || own.title}>
              <h2>{drawn() ?? own.title}</h2>
            </Show>
            <Show when={own.hint}>{(hint) => <InfoBubble tip={hint()} onAccent />}</Show>
          </Badge>
        </div>
      </Show>
      <Show when={action()}>
        <div class="glim-panel-action">{action()}</div>
      </Show>
      {own.children}
    </div>
  );
}
