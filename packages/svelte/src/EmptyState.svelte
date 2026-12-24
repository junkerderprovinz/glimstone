<script lang="ts" module>
  import type { EmptyArtName } from "@glimstone/core";
  import type { Snippet } from "svelte";

  export interface EmptyStateProps {
    /** The page's own glyph, where no house picture fits. */
    glyph?: Snippet;
    /** The house picture, which moves while motion is on. */
    art?: EmptyArtName;
    /** What is missing, such as "No backups yet" or "No backups match the filter". */
    title: string;
    /** One line on how to get there, on an empty page. A card (`nested`) draws none: what needs explaining goes into the (i) at its title. */
    hint?: string;
    /** A Button that gets out of the empty state, such as "Add a backup" or "Clear the filter". */
    action?: Snippet;
    /** It stands inside a card, which already provides the surface. */
    nested?: boolean;
  }
</script>

<script lang="ts">
  import { EMPTY_ART } from "@glimstone/core";

  // What a list, table or panel shows when it holds nothing: a house picture and
  // a title in the muted ink, and an optional action. "Nothing
  // here yet" and "nothing matches the filter" take the same shape with
  // different words, so somebody is not sent looking for a filter that was
  // never set.
  let { glyph, art, title, hint, action, nested = false }: EmptyStateProps = $props();
</script>

<div data-glim="EmptyState" data-glim-title={title} class={nested ? "glim-empty" : "glim-card glim-empty"}>
  {#if art}<span class="glim-empty-art" aria-hidden="true">{@html EMPTY_ART[art]}</span>{:else if glyph}<span class="glim-empty-glyph" aria-hidden="true">{@render glyph()}</span>{/if}
  <p class="glim-empty-title">{title}</p>
  {#if hint && !nested}<p class="glim-empty-hint">{hint}</p>{/if}
  {@render action?.()}
</div>
