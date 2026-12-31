<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { ColumnEntryBase } from "@glimstone/core";

  export interface ColumnEntry extends ColumnEntryBase {
    glyph?: Snippet;
  }

  export interface ActionColumnProps {
    /** What the choice is about, for a screen reader. */
    label: string;
    /** The choices from top to bottom, the usual one last. */
    entries: ColumnEntry[];
    /** The button that opened it, or the box around it. */
    anchor: HTMLElement | null;
    text: { cancel: string };
    /** Called when nothing was chosen: Cancel, Escape and a press beside the column. */
    onClose: () => void;
  }
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { columnIsTight, leaveBehind, openColumn, type ColumnHandle } from "@glimstone/core";
  import Button from "./Button.svelte";
  import { IconClose } from "./glyphs.js";
  import { lift } from "./lift.js";

  // Opens a button into its choices, each a button of its own in a column over
  // the one that was pressed, such as the ways to add something. Mount it to
  // open it, and unmount it on onClose or once an entry has run. The last
  // entry stands nearest to the button and takes the focus, and Cancel covers
  // the button itself.
  let { label, entries, anchor, text, onClose }: ActionColumnProps = $props();

  let column: HTMLElement;
  let handle: ColumnHandle | undefined;
  // svelte-ignore state_referenced_locally
  const tight = columnIsTight(anchor);
  onMount(() => {
    handle = openColumn(column, anchor, () => onClose());
    return () => handle?.close();
  });

  function pressBeside(e: MouseEvent) {
    if (!(e.target as Element).closest("button")) handle?.leave();
  }
</script>

{#snippet ground()}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="glim-modal-backdrop" {@attach lift} {@attach leaveBehind} onmousedown={pressBeside}>
    <div bind:this={column} data-glim="ActionColumn" class="glim-column">
      <div role="menu" aria-label={label} class="glim-column-menu">
        {#each entries as entry, i (entry.id)}
          <button
            {...entry.attrs}
            type="button"
            role="menuitem"
            disabled={entry.reason !== undefined}
            onclick={() => handle?.choose(entry)}
            class="glim-column-item glim-stagger-row"
            style:--row-i={entries.length - 1 - i}
          >
            {#if entry.glyph}<span class="glim-column-glyph" aria-hidden="true">{@render entry.glyph()}</span>{/if}
            <span class="glim-column-words">
              <span>{entry.label}</span>
              {#if entry.reason}<span class="glim-column-reason">{entry.reason}</span>{/if}
            </span>
          </button>
        {/each}
      </div>
      <Button label={text.cancel} labelKey="cancel" glyph={IconClose} tone="accent" compact={tight} class="glim-column-cancel" onClick={() => handle?.leave()} />
    </div>
  </div>
{/snippet}
{@render ground()}
