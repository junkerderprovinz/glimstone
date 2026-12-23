<script lang="ts" module>
  import type { SidebarCardText } from "@glimstone/core";
  import type { Snippet } from "svelte";

  export interface SidebarCardProps {
    /** Whether the page has an entry of its own in the sidebar, bound with `bind:checked`. */
    checked: boolean;
    /** Called with the flipped value when the switch is pressed. */
    onChange?: (next: boolean) => void;
    /** The page's name. Its row stands under the switch while there is something to show in it. */
    name: string;
    /** What the switch does, drawn as an "(i)" beside it. */
    hint?: string;
    /** A figure in the page's row, such as how many entries the page has. */
    value?: string | number;
    /** Goes to the page. Open stands in the page's row while the page is in the sidebar. */
    onOpen?: () => void;
    /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
    sidebar?: boolean;
    /** The card's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
    /** The component's words, in the app's language; componentText(lang).sidebarCard. */
    text?: SidebarCardText;
    /** Further rows of the card. */
    rows?: Snippet;
    /** The page itself, which follows the card while the page has no entry in the sidebar. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { DESKTOP_QUERY, mediaMatches, SIDEBAR_CARD_TEXT, subscribeMedia } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import FieldRow from "./FieldRow.svelte";
  import Pill from "./Pill.svelte";
  import Toggle from "./Toggle.svelte";

  // The switch that gives a module's page an entry in the sidebar, at the top of
  // its settings. Without that entry the page follows right here, as it does in
  // a window too narrow for the sidebar, where there is no switch to draw.
  let { checked = $bindable(), onChange, name, hint, value, onOpen, sidebar, hueIndex, text = SIDEBAR_CARD_TEXT, rows, children }: SidebarCardProps = $props();

  let media = $state(mediaMatches(DESKTOP_QUERY));
  $effect(() => subscribeMedia(DESKTOP_QUERY, () => (media = mediaMatches(DESKTOP_QUERY))));
  const wide = $derived(sidebar ?? media);
  const open = $derived(checked && !!onOpen);
</script>

{#if wide}
  <Card data-glim="SidebarCard" title={text.title} {hueIndex}>
    <FieldRow label={text.label} {hint}><Toggle bind:checked {onChange} /></FieldRow>
    {#if value !== undefined || open}
      <FieldRow label={name}>
        {#if value !== undefined}<Pill class="glim-num">{value}</Pill>{/if}
        {#if open}<Button label={text.open} labelKey="open" onClick={onOpen} />{/if}
      </FieldRow>
    {/if}
    {@render rows?.()}
  </Card>
{/if}
{#if !wide || !checked}{@render children?.()}{/if}
