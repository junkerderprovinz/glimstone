<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { ListRowAction as CoreListRowAction, ListRowMenu as CoreListRowMenu, ListRowStatus } from "@glimstone/core";

  export type { ListRowStatus } from "@glimstone/core";
  export type ListRowAction = CoreListRowAction<Snippet>;
  export type ListRowMenu = CoreListRowMenu<Snippet>;

  export interface ListRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> {
    name: string;
    /** More about the row, drawn as an "(i)" beside the name. */
    tip?: string | null;
    /** Sets the name in monospace, for a path. */
    mono?: boolean;
    /** A quiet line under the name, such as when it was made or where it comes from. */
    meta?: string;
    /** Lets the buttons drop under the name where the row is narrow, for a short list of the person's own things, where each row's buttons are the point. */
    steady?: boolean;
    /** The glyph at the row's start, which fills with the accent while the row is reached. */
    tile?: Snippet;
    /** What stands at the row's end at rest. */
    badges?: Snippet;
    /** A row that differs from the rest, as a mark in the state colour with
     *  neutral words, in its own place before the value. The normal case passes
     *  nothing and stays quiet. */
    status?: ListRowStatus;
    /** The row's figure, such as a size, in a column of fixed width at its end,
     *  so a status beside it moves nothing. A unit in <small> stands quieter. */
    value?: Snippet;
    /** A control of the row's own, such as its switch, before the action. Buttons go in `action` and `menu`. A press on it does not open the row. */
    actions?: Snippet;
    /** The one action the row keeps in view, such as Run, as a quiet button. */
    action?: ListRowAction;
    /** Delete in view between the More button and the action, for a list whose rows are removed often, such as downloads. Its glyph alone, never in the fault colour. */
    remove?: ListRowAction;
    /** Every other action, such as pause, edit and delete, in the menu of the More button before the action. */
    menu?: ListRowMenu;
    /** The item's last runs as a RunStrip, just before the More button. A phone leaves it out for the name's room. */
    runs?: Snippet;
    class?: string;
  }
</script>

<script lang="ts">
  import { listRowStatus, menuPointUnder, takePageHue } from "@glimstone/core";
  import Button from "./Button.svelte";
  import ContextMenu from "./ContextMenu.svelte";
  import IconTipButton from "./IconTipButton.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import MarkSvg from "./MarkSvg.svelte";
  import { glyphFor, IconMore, IconTrash } from "./glyphs.js";

  // One row of a list: a glyph tile, the name, badges, and at its end a More button
  // for the rest and one quiet action, both in view (rule 6). A click
  // handler makes the whole row a way into its object, by keyboard too. The
  // other props of a <div> go to the row.
  let { name, tip, mono, meta, steady, tile, badges, status, value, actions, action, remove, menu, runs, class: className, onclick, onkeydown, ...rest }: ListRowProps = $props();

  // The row narrows its action to the glyph below this window width, as a connection row does.
  const NARROW = 640;
  let menuAt = $state<{ x: number; y: number } | null>(null);
  let more = $state<HTMLElement | null>(null);

  const stay = (e: MouseEvent) => e.stopPropagation();
  const reach = (e: Event) => takePageHue(e.currentTarget as HTMLElement);
  function toggleMenu(e: MouseEvent & { currentTarget: EventTarget & HTMLElement }) {
    more = e.currentTarget;
    menuAt = menuAt ? null : menuPointUnder(e.currentTarget);
  }

  function keys(e: KeyboardEvent & { currentTarget: EventTarget & HTMLDivElement }) {
    onkeydown?.(e);
    if (!onclick || e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    e.currentTarget.click();
  }
  const classes = $derived(["glim-list-row", onclick && "glim-list-row--opens", steady && "glim-list-row--steady", className].filter(Boolean).join(" "));
</script>

{#snippet nameLine()}
  <span class={mono ? "glim-list-row-name glim-list-row-name--mono" : "glim-list-row-name"}>
    <span class="glim-list-row-title">{name}</span>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    {#if tip}<span class="glim-list-row-tip" onclick={stay}><InfoBubble {tip} /></span>{/if}
  </span>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div data-glim="ListRow" role="group" aria-label={name} tabindex={onclick ? 0 : undefined} {...rest} {onclick} onkeydown={keys} class={classes}>
  {#if tile}<span class="glim-list-row-tile">{@render tile()}</span>{/if}
  {#if meta}
    <span class="glim-list-row-text">
      {@render nameLine()}
      <span class="glim-list-row-meta">{meta}</span>
    </span>
  {:else}
    {@render nameLine()}
  {/if}
  {#if badges || status}
    <span class="glim-list-row-facts">
      {#if badges}<span class="glim-list-row-badges">{@render badges()}</span>{/if}
      {#if status}
        {@const look = listRowStatus(status.tone)}
        <span class="glim-list-row-status" data-tone={status.tone}>
          {#if look.mark}<MarkSvg mark={look.mark} class="glim-status-mark" />{:else}<span class={look.live ? "glim-status-dot glim-live" : "glim-status-dot"} aria-hidden="true"></span>{/if}
          <span>{status.label}</span>
          <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
          {#if status.tip}<span class="glim-list-row-tip" onclick={stay}><InfoBubble tip={status.tip} /></span>{/if}
        </span>
      {/if}
    </span>
  {/if}
  {#if value}<span class="glim-list-row-value">{@render value()}</span>{/if}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  {#if actions}<span class="glim-list-row-actions" onclick={stay}>{@render actions()}</span>{/if}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  {#if action || remove || menu || runs}
    <span class="glim-list-row-end" onclick={stay}>
      {#if runs}<span class="glim-list-row-runs">{@render runs()}</span>{/if}
      {#if menu}
        <IconTipButton
          tip={menu.label}
          aria-haspopup="menu"
          ariaExpanded={menuAt !== null}
          class="glim-btn-bare glim-icon-btn glim-list-row-more"
          onpointerenter={reach}
          onfocusin={reach}
          onclick={toggleMenu}
        >
          {@render IconMore()}
        </IconTipButton>
        {#if menuAt}
          <ContextMenu x={menuAt.x} y={menuAt.y} end items={menu.items} label={menu.label} opener={more} onClose={() => (menuAt = null)} />
        {/if}
      {/if}
      {#if remove}
        <Button
          tone="subtle"
          compact
          label={remove.label}
          labelKey={remove.labelKey}
          glyph={remove.glyph ?? (remove.labelKey ? glyphFor(remove.labelKey) : undefined) ?? IconTrash}
          disabled={remove.disabled}
          title={remove.tip}
          onClick={remove.onClick}
        />
      {/if}
      {#if action}
        <Button tone="subtle" label={action.label} labelKey={action.labelKey} glyph={action.glyph} disabled={action.disabled} title={action.tip} compactBelow={NARROW} onClick={action.onClick} />
      {/if}
    </span>
  {/if}
</div>
