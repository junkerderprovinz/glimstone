<script lang="ts" module>
  import type { EmptyArtName } from "@glimstone/core";
  import type { Snippet } from "svelte";

  export interface EmptyStateProps {
    /** The page's own glyph, so the empty state echoes the place it is on. */
    glyph?: Snippet;
    /** House picture of the empty state, shown in place of the glyph where the card has room for it. */
    art?: EmptyArtName;
    /** What is missing, such as "No backups yet" or "No backups match the filter". */
    title: string;
    /** One line on how to get there; anything longer goes into a bubble or a window. */
    hint?: string;
    /** A Button that gets out of the empty state, such as "Add a backup" or "Clear the filter". */
    action?: Snippet;
    /** It stands inside a card, which already provides the surface. */
    nested?: boolean;
  }
</script>

<script lang="ts">
  import { EMPTY_ART } from "@glimstone/core";

  // What a list, table or panel shows when it holds nothing: a glyph or a house picture and a
  // title in the muted ink, an optional hint and an optional action. "Nothing
  // here yet" and "nothing matches the filter" take the same shape with
  // different words, so somebody is not sent looking for a filter that was
  // never set.
  let { glyph, art, title, hint, action, nested = false }: EmptyStateProps = $props();
</script>

<div data-glim="EmptyState" data-glim-title={title} class={nested ? "glim-empty" : "glim-card glim-empty"}>
  {#if art}<span class="glim-empty-art" aria-hidden="true">{@html EMPTY_ART[art]}</span>{:else if glyph}<span class="glim-empty-glyph" aria-hidden="true">{@render glyph()}</span>{/if}
  <p class="glim-empty-title">{title}</p>
  {#if hint}<p class="glim-empty-hint">{hint}</p>{/if}
  {@render action?.()}
</div>
