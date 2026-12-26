<script lang="ts" module>
  import type { Snippet } from "svelte";

  export interface SubCardProps {
    /** The group's name, a title above its content. */
    title?: string;
    /** One line on what the group does, drawn as an "(i)" beside the title. */
    hint?: string;
    /** What belongs to the whole group, such as a switch, at the end of the
     *  title's line. */
    end?: Snippet;
    children: Snippet;
  }
</script>

<script lang="ts">
  import InfoBubble from "./InfoBubble.svelte";

  // A titled group inside a card or a window, filled with cards and lying on
  // the card without them. It takes the place of a fold-out, so nothing hides
  // behind a click.
  let { title, hint, end, children }: SubCardProps = $props();
  const titleId = $props.id();
</script>

<section
  data-glim="SubCard"
  data-glim-title={title}
  class={`glim-subcard${title ? " glim-subcard--titled" : ""}`}
  aria-labelledby={title ? titleId : undefined}
>
  <!-- The id is on the words alone, or the bubble's text would join the group's name. -->
  {#if title || end}
    <div class="glim-subcard-head">
      {#if title}
        <h3 class="glim-subcard-title">
          <span id={titleId}>{title}</span>
          {#if hint}<InfoBubble tip={hint} />{/if}
        </h3>
      {/if}
      {#if end}<div class="glim-subcard-end">{@render end()}</div>{/if}
    </div>
  {/if}
  {@render children()}
</section>
