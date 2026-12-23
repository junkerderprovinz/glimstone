import type { ReactNode } from "react";
import { DESKTOP_QUERY } from "@glimstone/core";
import { Card } from "./Card.tsx";
import { useMedia } from "./useMedia.ts";

// The instance cards of an app: gathered on one card with a section badge, or
// each for itself on the Instances page of a wide window.

export interface InstanceGroupProps {
  /** The section's name, such as "Instances". On its own page of a wide window a screen reader alone hears it. */
  title: string;
  /** What the instances are, drawn as an "(i)" in the section's badge. */
  hint?: string;
  /** Where the group stands. On the instances' own page a wide window has the page to name them, so each card stands alone there. */
  place?: "overview" | "page";
  /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
  sidebar?: boolean;
  /** The group's position in the rainbow, counted over the cards on the page. */
  hueIndex?: number;
  /** The InstanceCards. */
  children: ReactNode;
}

export function InstanceGroup({ title, hint, place = "overview", sidebar, hueIndex, children }: InstanceGroupProps) {
  const media = useMedia(DESKTOP_QUERY);
  if (place === "page" && (sidebar ?? media)) {
    return (
      <div data-glim="InstanceGroup" className="glim-instance-grid">
        <h2 className="glim-sr-only">{title}</h2>
        {children}
      </div>
    );
  }
  return (
    <Card data-glim="InstanceGroup" title={title} hint={hint} hueIndex={hueIndex}>
      <div className="glim-instance-grid">{children}</div>
    </Card>
  );
}
