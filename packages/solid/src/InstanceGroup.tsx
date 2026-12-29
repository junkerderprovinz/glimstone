import { createUniqueId, Match, Show, Switch, type JSX } from "solid-js";
import { DESKTOP_QUERY } from "@glimstone/core";
import { Card } from "./Card.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { useMedia } from "./useMedia.ts";

// The instance cards of an app on its Instances page: each for itself where the
// window has the room, gathered on one card with a section badge on a phone.

export interface InstanceGroupProps {
  /** The section's name, such as "Instances". In a wide window a screen reader alone hears it, unless `headed` is on. */
  title: string;
  /** What the instances are, drawn as an "(i)" in the section's badge or beside its heading. */
  hint?: string;
  /** Whether the window shows the sidebar, and so has the room for cards that stand alone. Left out, it follows the window's width, from 48rem on. */
  sidebar?: boolean;
  /** Shows the title over the cards in a wide window, for a page with several groups. */
  headed?: boolean;
  /** The group's position in the rainbow, counted over the cards on the page. */
  hueIndex?: number;
  /** The InstanceCards. */
  children: JSX.Element;
}

export function InstanceGroup(props: InstanceGroupProps) {
  const media = useMedia(DESKTOP_QUERY);
  const wide = () => props.sidebar ?? media();
  const titleId = createUniqueId();
  return (
    <Switch
      fallback={
        <Card data-glim="InstanceGroup" title={props.title} hint={props.hint} hueIndex={props.hueIndex}>
          <div class="glim-instance-room">
            <div class="glim-instance-grid">{props.children}</div>
          </div>
        </Card>
      }
    >
      <Match when={wide() && props.headed}>
        <section data-glim="InstanceGroup" class="glim-instance-group" aria-labelledby={titleId}>
          <h2 class="glim-instance-heading">
            <span id={titleId}>{props.title}</span>
            <Show when={props.hint}>{(hint) => <InfoBubble tip={hint()} />}</Show>
          </h2>
          <div class="glim-instance-room">
            <div class="glim-instance-grid">{props.children}</div>
          </div>
        </section>
      </Match>
      <Match when={wide()}>
        <div data-glim="InstanceGroup" class="glim-instance-room">
          <h2 class="glim-sr-only">{props.title}</h2>
          <div class="glim-instance-grid">{props.children}</div>
        </div>
      </Match>
    </Switch>
  );
}
