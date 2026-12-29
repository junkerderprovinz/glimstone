import { useId, type ReactNode } from "react";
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
  children: ReactNode;
}

export function InstanceGroup({ title, hint, sidebar, headed = false, hueIndex, children }: InstanceGroupProps) {
  const media = useMedia(DESKTOP_QUERY);
  const titleId = useId();
  if ((sidebar ?? media) && headed) {
    return (
      <section data-glim="InstanceGroup" className="glim-instance-group" aria-labelledby={titleId}>
        <h2 className="glim-instance-heading">
          <span id={titleId}>{title}</span>
          {hint && <InfoBubble tip={hint} />}
        </h2>
        <div className="glim-instance-room">
          <div className="glim-instance-grid">{children}</div>
        </div>
      </section>
    );
  }
  if (sidebar ?? media) {
    return (
      <div data-glim="InstanceGroup" className="glim-instance-room">
        <h2 className="glim-sr-only">{title}</h2>
        <div className="glim-instance-grid">{children}</div>
      </div>
    );
  }
  return (
    <Card data-glim="InstanceGroup" title={title} hint={hint} hueIndex={hueIndex}>
      <div className="glim-instance-room">
        <div className="glim-instance-grid">{children}</div>
      </div>
    </Card>
  );
}
