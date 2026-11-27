<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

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
    /** The page that is showing. */
    children?: Snippet;
    class?: string;
    style?: string;
  }
</script>

<script lang="ts">
  import { opensInApp, settingsNavView } from "@glimstone/core";
  import { IconBack, IconForward } from "./glyphs.js";
  import { css } from "./style.js";

  // The pages of a settings area as a light list in a column of its own, and
  // the page beside it. Below 36rem of its own width it becomes a phone's two
  // steps: the groups with their rows, and a page with a back link to them.
  // The other props of a <div> go to the root.
  let { groups, value, onChange, label, backHref, children, class: className = "", style, ...rest }: SettingsNavProps = $props();

  const id = $props.id();
  const view = $derived(settingsNavView(groups, value));

  function open(e: MouseEvent, next: string | null, link: boolean) {
    if (!onChange || (link && !opensInApp(e))) return;
    e.preventDefault();
    if (next !== value) onChange(next);
  }
</script>

<div data-glim="SettingsNav" {...rest} data-root={view.root ? "" : undefined} class={`glim-settings ${className}`.trim()} {style}>
  <nav class="glim-settings-nav" aria-label={label}>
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
