<script lang="ts" module>
  import type { Snippet } from "svelte";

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
    children: Snippet;
  }
</script>

<script lang="ts">
  import { DESKTOP_QUERY, mediaMatches, subscribeMedia } from "@glimstone/core";
  import Card from "./Card.svelte";
  import InfoBubble from "./InfoBubble.svelte";

  // The instance cards of an app on its Instances page: each for itself where the
  // window has the room, gathered on one card with a section badge on a phone.
  let { title, hint, sidebar, headed = false, hueIndex, children }: InstanceGroupProps = $props();

  let media = $state(mediaMatches(DESKTOP_QUERY));
  $effect(() => subscribeMedia(DESKTOP_QUERY, () => (media = mediaMatches(DESKTOP_QUERY))));
  const wide = $derived(sidebar ?? media);
  const titleId = $props.id();
</script>

{#if wide && headed}
  <section data-glim="InstanceGroup" class="glim-instance-group" aria-labelledby={titleId}>
    <h2 class="glim-instance-heading">
      <span id={titleId}>{title}</span>
      {#if hint}<InfoBubble tip={hint} />{/if}
    </h2>
    <div class="glim-instance-room">
      <div class="glim-instance-grid">{@render children()}</div>
    </div>
  </section>
{:else if wide}
  <div data-glim="InstanceGroup" class="glim-instance-room">
    <h2 class="glim-sr-only">{title}</h2>
    <div class="glim-instance-grid">{@render children()}</div>
  </div>
{:else}
  <Card data-glim="InstanceGroup" {title} {hint} {hueIndex}>
    <div class="glim-instance-room">
      <div class="glim-instance-grid">{@render children()}</div>
    </div>
  </Card>
{/if}
