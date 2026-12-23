<script lang="ts" module>
  import type { EmptyArtName, ListCardText } from "@glimstone/core";
  import type { Snippet } from "svelte";

  export interface ListCardProps {
    /** The list's name, on the card's badge. */
    title: string;
    /** What the list is for, drawn as an "(i)" beside the title. */
    hint?: string;
    /** One control for the whole list, at the end of the card's top edge. */
    action?: Snippet;
    /** The list holds nothing yet. The card then shows its empty state alone, without rows or search. */
    empty: boolean;
    /** What is missing, such as "No folders yet". */
    emptyTitle: string;
    /** One line under it on how to get there. */
    emptyHint?: string;
    /** The list's own glyph over the empty state. */
    glyph?: Snippet;
    /** House picture of the empty state, in place of the glyph. */
    art?: EmptyArtName;
    /** The field that filters the list, above its rows. */
    search?: Snippet;
    /** Says that the search found none of the entries, such as "No folder matches". The search stays, and no button leads out of it. */
    noMatch?: string;
    /** Opens the window that asks for a new entry's fields. Without it the card draws no Add, for a list whose Add stands elsewhere. */
    onAdd?: () => void;
    /** The words on Add where the list has better ones, such as "Add folder". */
    addLabel?: string;
    /** Why nothing can be added. Greys Add and stands in its bubble. */
    addRefused?: string;
    /** Buttons before Add, such as Import. */
    actions?: Snippet;
    /** Fills the height its page leaves, with the buttons at the bottom. */
    fill?: boolean;
    /** It lies on a card already, where it is a sub-card. */
    nested?: boolean;
    /** The card's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
    /** The word on Add, in the app's language; componentText(lang).listCard. */
    text?: ListCardText;
    /** The rows. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { LIST_CARD_TEXT } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import EmptyState from "./EmptyState.svelte";
  import SubCard from "./SubCard.svelte";

  // A list on a card: its rows with the buttons at the foot, or, while it holds
  // nothing, the empty state and the same buttons. The card never holds the
  // fields of a new entry; Add opens a window that asks for them.
  let { title, hint, action, empty, emptyTitle, emptyHint, glyph, art, search, noMatch, onAdd, addLabel, addRefused, actions, fill, nested, hueIndex, text = LIST_CARD_TEXT, children }: ListCardProps = $props();

  const lost = $derived(!empty && !!noMatch);
</script>

{#snippet body()}
  {#if empty}
    <EmptyState nested {glyph} {art} title={emptyTitle} hint={emptyHint} />
  {:else}
    {@render search?.()}
    {#if lost}<EmptyState nested {glyph} title={noMatch!} />{:else}{@render children?.()}{/if}
  {/if}
  {#if (actions || onAdd) && !lost}
    <div class="glim-empty-foot">
      {@render actions?.()}
      {#if onAdd}<Button label={addLabel ?? text.add} labelKey="add" disabled={!!addRefused} title={addRefused} onClick={onAdd} />{/if}
    </div>
  {/if}
{/snippet}

{#if nested}
  <SubCard {title} {hint} end={action}>{@render body()}</SubCard>
{:else}
  <Card data-glim="ListCard" data-fill={fill ? "" : undefined} {title} {hint} {action} {hueIndex}>{@render body()}</Card>
{/if}
