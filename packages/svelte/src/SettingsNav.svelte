<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { SettingsNavText } from "@glimstone/core";

  export interface SettingsNavItem {
    /** Stable id, handed back by onChange. */
    id: string;
    label: string;
    /** The page's glyph, muted until the row is chosen or under the pointer. */
    glyph?: Snippet;
    /** The page's own address, so a modified click opens it beside the current one.
     *  Without one the row is a button. */
    href?: string;
  }

  export interface SettingsNavGroup {
    /** A short name in sentence case, such as "Sync". */
    title: string;
    items: SettingsNavItem[];
  }

  export interface SettingsNavProps extends Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "children" | "class" | "style"> {
    groups: SettingsNavGroup[];
    /** The page that is showing. Without one a phone shows the list itself. */
    value: string | null;
    /** Called with the page a row opens, and with null from the back link. Left
     *  out, a row with an href is a plain link for the app's router. */
    onChange?: (id: string | null) => void;
    /** The area's name, such as "Settings": the list's accessible name and the
     *  back link's words. */
    label: string;
    /** Where the back link leads, the list's own address. Without one it is a button. */
    backHref?: string;
    /** The person's order of the pages as ids, which the tiles follow with cards.
     *  Without one they stand in the order of the groups. */
    order?: readonly string[] | null;
    /** Hears the whole new order once a tile is dragged or moved with Alt and an
     *  arrow key. Without it, and always without cards, nothing moves. */
    onReorder?: (order: string[]) => void;
    /** The words the component brings along, in the app's language. */
    text?: Partial<SettingsNavText>;
    /** The page that is showing. */
    children?: Snippet;
    class?: string;
    style?: string;
  }
</script>

<script lang="ts">
  import { moveItem, opensInApp, reorderList, SETTINGS_NAV_TEXT, settingsNavTilesView, settingsNavView, watchSettingsNavRoom } from "@glimstone/core";
  import { useLayout } from "./engines.svelte.js";
  import { IconBack, IconForward } from "./glyphs.js";
  import { css } from "./style.js";

  // The pages of a settings area in a column of its own, and the page beside
  // it: with cards a column of tiles in the person's order, without them a
  // light list in titled groups. Below 36rem of its own width it becomes a
  // phone's two steps, the pages and then a page with a back link to them.
  // The other props of a <div> go to the root.
  let { groups, value, onChange, label, backHref, order, onReorder, text, children, class: className = "", style, ...rest }: SettingsNavProps = $props();

  const id = $props.id();
  const layout = useLayout();
  const cards = $derived(layout.current !== "flat");
  const reorder = $derived(cards && !!onReorder);
  const view = $derived(settingsNavView(groups, value));
  const tiles = $derived(settingsNavTilesView(groups, value, order));
  let nav: HTMLElement | undefined = $state();

  $effect(() => {
    const list = nav;
    if (!reorder || !list) return;
    return reorderList(list, {
      items: () => [...list.children] as HTMLElement[],
      onMove: (from, to) => onReorder?.(moveItem(tiles.tiles.map((t) => t.item.id), from, to)),
      moved: (from, to, count) => ({ ...SETTINGS_NAV_TEXT, ...text }).moved(tiles.tiles[from]?.item.label ?? "", to + 1, count),
    });
  });

  $effect(() => {
    if (nav) return watchSettingsNavRoom(nav);
  });

  function open(e: MouseEvent, next: string | null, link: boolean) {
    if (!onChange || (link && !opensInApp(e))) return;
    e.preventDefault();
    if (next !== value) onChange(next);
  }
</script>

<div data-glim="SettingsNav" {...rest} data-root={view.root ? "" : undefined} class={`glim-settings ${className}`.trim()} {style}>
  <nav
    bind:this={nav}
    class="glim-settings-nav"
    class:glim-settings-tiles={cards}
    class:glim-settings-tiles--reorder={reorder}
    aria-label={label}
  >
    {#if cards}
      {#each tiles.tiles as tile (tile.item.id)}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <svelte:element
          this={tile.item.href ? "a" : "button"}
          href={tile.item.href}
          type={tile.item.href ? undefined : "button"}
          class={tile.className}
          style={css(tile.style)}
          aria-current={tile.active ? "page" : undefined}
          aria-keyshortcuts={reorder ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
          onclick={(e: MouseEvent) => open(e, tile.item.id, !!tile.item.href)}
        >
          {@render tile.item.glyph?.()}
          <span class="glim-sel-tile-label">{tile.item.label}</span>
          <span class="glim-settings-chevron" aria-hidden="true">{@render IconForward()}</span>
        </svelte:element>
      {/each}
    {:else}
      {#each view.groups as g, i (g.title)}
        <div class="glim-settings-group" role="group" aria-labelledby={`${id}-${i}`}>
          <div id={`${id}-${i}`} class="glim-settings-group-title">{g.title}</div>
          {#each g.rows as row (row.item.id)}
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <svelte:element
              this={row.item.href ? "a" : "button"}
              href={row.item.href}
              type={row.item.href ? undefined : "button"}
              class={row.className}
              style={css(row.style)}
              aria-current={row.active ? "page" : undefined}
              onclick={(e: MouseEvent) => open(e, row.item.id, !!row.item.href)}
            >
              {@render row.item.glyph?.()}
              <span class="glim-nav-label">{row.item.label}</span>
              <span class="glim-settings-chevron" aria-hidden="true">{@render IconForward()}</span>
            </svelte:element>
          {/each}
        </div>
      {/each}
    {/if}
  </nav>
  <div class="glim-settings-page">
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <svelte:element
      this={backHref ? "a" : "button"}
      href={backHref}
      type={backHref ? undefined : "button"}
      class="glim-settings-back"
      onclick={(e: MouseEvent) => open(e, null, !!backHref)}
    >
      {@render IconBack()}
      <span>{label}</span>
    </svelte:element>
    {@render children?.()}
  </div>
</div>
