<script lang="ts" module>
  import type { HTMLLiAttributes } from "svelte/elements";
  import type { ListGroupText, ListItemState } from "@glimstone/core";
  import type { ListRowAction, ListRowMenu } from "./ListRow.svelte";

  export interface ListGroupHeadProps extends Omit<HTMLLiAttributes, "children" | "class"> {
    name: string;
    /** How each of its items stands, folded away or not. */
    items: readonly ListItemState[];
    folded: boolean;
    /** Hears the state a press on the fold button asks for. */
    onFold: (folded: boolean) => void;
    /** The group's colour, a palette name or `#rrggbb`, which it wears with the rainbow look off too. */
    hue?: string;
    /** Its place among the list's groups, which gives it the rainbow look's colour when it has none of its own. */
    place?: number;
    /** The one action it keeps in view, such as running its items, as a quiet button. */
    action?: ListRowAction;
    /** Every other action, such as rename, move and delete, behind the More button. */
    menu?: ListRowMenu;
    text?: ListGroupText;
    class?: string;
  }
</script>

<script lang="ts">
  import { LIST_GROUP_TEXT, badgeClassName, groupState, hueStyle, hueVars, menuPointUnder, takePageHue } from "@glimstone/core";
  import Button from "./Button.svelte";
  import EmptyState from "./EmptyState.svelte";
  import ContextMenu from "./ContextMenu.svelte";
  import IconTipButton from "./IconTipButton.svelte";
  import { IconExpand, IconMore } from "./glyphs.js";
  import { css } from "./style.js";

  // A group's heading in a grouped list, the top of the group's card: the name
  // in the notch, and on its line the fold, how its items stand, a More button
  // and one action. An open group without items says so under the line. It is
  // one of the list's own items, so
  // reorderList carries it like the rest, and an item let go on it joins the
  // group. The other props of an <li> go to the heading.
  let { name, items, folded, onFold, hue, place, action, menu, text = LIST_GROUP_TEXT, class: className, style, ...rest }: ListGroupHeadProps = $props();

  // The action narrows to its glyph below this window width, as a list row's does.
  const NARROW = 640;
  const nameClass = `glim-list-group-name ${badgeClassName({ tone: "heading", size: "heading", wrap: true, inFlow: true })}`;
  let menuAt = $state<{ x: number; y: number } | null>(null);
  let more = $state<HTMLElement | null>(null);

  const stay = (e: MouseEvent) => e.stopPropagation();
  const reach = (e: Event) => takePageHue(e.currentTarget as HTMLElement);
  function toggleMenu(e: MouseEvent & { currentTarget: EventTarget & HTMLElement }) {
    more = e.currentTarget;
    menuAt = menuAt ? null : menuPointUnder(e.currentTarget);
  }

  const standing = $derived(groupState(items));
  const own = $derived(hueStyle(hue));
  const vars = $derived(own ?? (place === undefined ? undefined : hueVars(place)));
  const fold = $derived(text.fold(name, folded));
  const classes = $derived(["glim-list-group-head", vars && "glim-hue", own && "glim-hue-own", className].filter(Boolean).join(" "));
</script>

<li data-glim="ListGroupHead" data-folded={folded ? "" : undefined} {...rest} style={[style, css(vars)].filter(Boolean).join("; ") || undefined} class={classes}>
  <span class={nameClass}>{name}</span>
  <button type="button" class="glim-btn-bare glim-list-group-fold" aria-expanded={!folded} aria-label={fold} title={fold} onclick={() => onFold(!folded)}>
    {@render IconExpand()}
  </button>
  {#if standing.state !== "empty"}
    <span class="glim-list-group-state" data-state={standing.state}>{text.state(standing)}</span>
  {/if}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  {#if action || menu}
    <span class="glim-list-group-end" onclick={stay}>
      {#if menu}
        <IconTipButton
          tip={menu.label}
          aria-haspopup="menu"
          ariaExpanded={menuAt !== null}
          class="glim-btn-bare glim-icon-btn"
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
      {#if action}
        <Button tone="subtle" label={action.label} labelKey={action.labelKey} glyph={action.glyph} disabled={action.disabled} compactBelow={NARROW} onClick={action.onClick} />
      {/if}
    </span>
  {/if}
  {#if standing.state === "empty" && !folded}
    <EmptyState nested title={text.state(standing)} />
  {/if}
</li>
