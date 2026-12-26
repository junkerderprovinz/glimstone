<script lang="ts" module>
  import type { Snippet } from "svelte";

  export interface EntryCardProps {
    /** The entry's name, which also names its group. */
    label: string;
    /** What belongs to the entry as a whole, such as Remove, at the end of the
     *  label's line. */
    end?: Snippet;
    /** The hue of the card the entries belong to. */
    hueIndex?: number;
    children: Snippet;
  }
</script>

<script lang="ts">
  import Card from "./Card.svelte";

  // One entry of EntryCards. Its card draws no badge, so it reads as part of
  // the card above, and its label is a plain line with the entry's own buttons
  // at its end.
  let { label, end, hueIndex, children }: EntryCardProps = $props();
  const labelId = $props.id();
</script>

<li>
  <Card data-glim="EntryCard" data-glim-label={label} {hueIndex}>
    <div role="group" aria-labelledby={labelId} class="glim-entry-body">
      <div class="glim-entry-head">
        <span id={labelId} class="glim-entry-label">{label}</span>
        {#if end}<div class="glim-entry-end">{@render end()}</div>{/if}
      </div>
      {@render children()}
    </div>
  </Card>
</li>
