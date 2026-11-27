import { createMemo, createUniqueId, For, splitProps, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { opensInApp, settingsNavRow } from "@glimstone/core";
import { IconBack, IconForward } from "./glyphs.tsx";
import { css } from "./style.ts";

// The pages of a settings area as a light list in a column of its own, and the
// page beside it. Below 36rem of its own width it becomes a phone's two steps:
// the groups with their rows, and a page with a back link to them. The other
// props of a <div> go to the root.

export interface SettingsNavItem {
  /** Stable id, handed back by onChange. */
  id: string;
  label: string;
  /** The page's glyph, muted until the row is chosen or under the pointer. A
   *  function that draws it, as on a Selector's item, so one list of groups can
   *  stand in two places. */
  glyph?: () => JSX.Element;
  /** The page's own address, so a modified click opens it beside the current one.
   *  Without one the row is a button. */
  href?: string;
}

export interface SettingsNavGroup {
  /** A short name in sentence case, such as "Sync". */
  title: string;
  items: SettingsNavItem[];
}

export interface SettingsNavProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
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
  children?: JSX.Element;
}

export function SettingsNav(all: SettingsNavProps) {
  const [props, rest] = splitProps(all, ["groups", "value", "onChange", "label", "backHref", "children", "class"]);
  const id = createUniqueId();
  // Each group's first rank, so a row keeps its rainbow position across the
  // groups. The rows themselves follow the groups as given, so a choice
  // restyles them in place and the focus stays on the row that was pressed.
  const starts = createMemo(() => {
    const at: number[] = [];
    let rank = 0;
    for (const g of props.groups) {
      at.push(rank);
      rank += g.items.length;
    }
    return at;
  });
  const open = (next: string | null, link: boolean) => (e: MouseEvent) => {
    if (!props.onChange || (link && !opensInApp(e))) return;
    e.preventDefault();
    if (next !== props.value) props.onChange(next);
  };
  return (
    <div data-glim="SettingsNav" {...rest} data-root={props.value == null ? "" : undefined} class={`glim-settings ${props.class ?? ""}`.trim()}>
      <nav class="glim-settings-nav" aria-label={props.label}>
        <For each={props.groups}>
          {(g, i) => (
            <div class="glim-settings-group" role="group" aria-labelledby={`${id}-${i()}`}>
              <div id={`${id}-${i()}`} class="glim-settings-group-title">
                {g.title}
              </div>
              <For each={g.items}>
                {(item, j) => {
                  const active = () => item.id === props.value;
                  const row = () => settingsNavRow(starts()[i()]! + j(), active());
                  return (
                    <Dynamic
                      component={item.href ? "a" : "button"}
                      href={item.href}
                      type={item.href ? undefined : "button"}
                      class={row().className}
                      style={css(row().style)}
                      aria-current={active() ? "page" : undefined}
                      onClick={open(item.id, !!item.href)}
                    >
                      {item.glyph?.()}
                      <span class="glim-nav-label">{item.label}</span>
                      <span class="glim-settings-chevron" aria-hidden="true">
                        <IconForward />
                      </span>
                    </Dynamic>
                  );
                }}
              </For>
            </div>
          )}
        </For>
      </nav>
      <div class="glim-settings-page">
        <Dynamic
          component={props.backHref ? "a" : "button"}
          href={props.backHref}
          type={props.backHref ? undefined : "button"}
          class="glim-settings-back"
          onClick={open(null, !!props.backHref)}
        >
          <IconBack />
          <span>{props.label}</span>
        </Dynamic>
        {props.children}
      </div>
    </div>
  );
}
