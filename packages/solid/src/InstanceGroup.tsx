import { mergeProps, Show, type JSX } from "solid-js";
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
  children: JSX.Element;
}

export function InstanceGroup(props: InstanceGroupProps) {
  const merged = mergeProps({ place: "overview" }, props);
  const media = useMedia(DESKTOP_QUERY);
  const wide = () => merged.sidebar ?? media();
  return (
    <Show
      when={merged.place === "page" && wide()}
      fallback={
        <Card data-glim="InstanceGroup" title={merged.title} hint={merged.hint} hueIndex={merged.hueIndex}>
          <div class="glim-instance-grid">{merged.children}</div>
        </Card>
      }
    >
      <div data-glim="InstanceGroup" class="glim-instance-grid">
        <h2 class="glim-sr-only">{merged.title}</h2>
        {merged.children}
      </div>
    </Show>
  );
}
