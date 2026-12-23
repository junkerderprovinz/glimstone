<script lang="ts" module>
  import type { Snippet } from "svelte";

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
    children: Snippet;
  }
</script>

<script lang="ts">
  import { DESKTOP_QUERY, mediaMatches, subscribeMedia } from "@glimstone/core";
  import Card from "./Card.svelte";

  // The instance cards of an app: gathered on one card with a section badge, or
  // each for itself on the Instances page of a wide window.
  let { title, hint, place = "overview", sidebar, hueIndex, children }: InstanceGroupProps = $props();

  let media = $state(mediaMatches(DESKTOP_QUERY));
  $effect(() => subscribeMedia(DESKTOP_QUERY, () => (media = mediaMatches(DESKTOP_QUERY))));
  const wide = $derived(sidebar ?? media);
</script>

{#if place === "page" && wide}
  <div data-glim="InstanceGroup" class="glim-instance-grid">
    <h2 class="glim-sr-only">{title}</h2>
    {@render children()}
  </div>
{:else}
  <Card data-glim="InstanceGroup" {title} {hint} {hueIndex}>
    <div class="glim-instance-grid">{@render children()}</div>
  </Card>
{/if}
