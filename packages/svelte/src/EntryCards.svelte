<script lang="ts" module>
  import type { Snippet } from "svelte";

  export interface EntryCardsProps {
    children: Snippet;
  }
</script>

<script lang="ts">
  // Lists entries that each hold several fields, one EntryCard per entry, under
  // the card they belong to.
  let { children }: EntryCardsProps = $props();
</script>

<ul data-glim="EntryCards" class="glim-entry-cards">{@render children()}</ul>
