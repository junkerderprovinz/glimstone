import { useEffect, useId, useRef, type CSSProperties, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { moveItem, opensInApp, reorderList, SETTINGS_NAV_TEXT, settingsNavTilesView, settingsNavView, watchSettingsNavRoom, type SettingsNavText } from "@glimstone/core";
import { useLayout } from "./engines.ts";
import { IconBack, IconForward } from "./glyphs.tsx";

// The pages of a settings area in a column of its own, and the page beside it:
// with cards a column of tiles in the person's order, without them a light list
// in titled groups. Below 36rem of its own width it becomes a phone's two
// steps, the pages and then a page with a back link to them. The other props
// of a <div> go to the root.

export interface SettingsNavItem {
  /** Stable id, handed back by onChange. */
  id: string;
  label: string;
  /** The page's glyph, muted until the row is chosen or under the pointer. */
  glyph?: ReactNode;
  /** The page's own address, so a modified click opens it beside the current one.
   *  Without one the row is a button. */
  href?: string;
}

export interface SettingsNavGroup {
  /** A short name in sentence case, such as "Sync". */
  title: string;
  items: SettingsNavItem[];
}

export interface SettingsNavProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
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
  children?: ReactNode;
}

export function SettingsNav({ groups, value, onChange, label, backHref, order, onReorder, text, children, className = "", ...rest }: SettingsNavProps) {
  const id = useId();
  const [layout] = useLayout();
  const cards = layout !== "flat";
  const reorder = cards && !!onReorder;
  const view = settingsNavView(groups, value);
  const tiles = settingsNavTilesView(groups, value, order);
  const nav = useRef<HTMLElement>(null);
  // The list outlives a render, so it reads the order and the words in force.
  const latest = useRef({ tiles, onReorder, words: { ...SETTINGS_NAV_TEXT, ...text } });
  latest.current = { tiles, onReorder, words: { ...SETTINGS_NAV_TEXT, ...text } };
  useEffect(() => {
    const list = nav.current;
    if (!reorder || !list) return;
    return reorderList(list, {
      items: () => [...list.children] as HTMLElement[],
      onMove: (from, to) => {
        const { tiles, onReorder } = latest.current;
        onReorder?.(moveItem(tiles.tiles.map((t) => t.item.id), from, to));
      },
      moved: (from, to, count) => {
        const { tiles, words } = latest.current;
        return words.moved(tiles.tiles[from]?.item.label ?? "", to + 1, count);
      },
    });
  }, [reorder]);
  useEffect(() => (nav.current ? watchSettingsNavRoom(nav.current) : undefined), []);
  const open = (next: string | null, link: boolean) => (e: MouseEvent) => {
    if (!onChange || (link && !opensInApp(e))) return;
    e.preventDefault();
    if (next !== value) onChange(next);
  };
  const Back = (backHref ? "a" : "button") as "a";
  const page = (item: SettingsNavItem, className: string, style: Record<string, string>, active: boolean, name: ReactNode) => {
    const Row = (item.href ? "a" : "button") as "a";
    return (
      <Row
        key={item.id}
        href={item.href}
        {...(item.href ? {} : { type: "button" })}
        className={className}
        style={style as CSSProperties}
        aria-current={active ? "page" : undefined}
        aria-keyshortcuts={reorder ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
        onClick={open(item.id, !!item.href)}
      >
        {item.glyph}
        {name}
        <span className="glim-settings-chevron" aria-hidden="true">
          <IconForward />
        </span>
      </Row>
    );
  };
  return (
    <div data-glim="SettingsNav" {...rest} data-root={view.root ? "" : undefined} className={`glim-settings ${className}`.trim()}>
      <nav
        ref={nav}
        className={`glim-settings-nav${cards ? " glim-settings-tiles" : ""}${reorder ? " glim-settings-tiles--reorder" : ""}`}
        aria-label={label}
      >
        {cards
          ? tiles.tiles.map(({ item, className: tileClass, style, active }) =>
              page(item, tileClass, style, active, <span className="glim-sel-tile-label">{item.label}</span>),
            )
          : view.groups.map((g, i) => (
              <div key={g.title} className="glim-settings-group" role="group" aria-labelledby={`${id}-${i}`}>
                <div id={`${id}-${i}`} className="glim-settings-group-title">
                  {g.title}
                </div>
                {g.rows.map(({ item, className: rowClass, style, active }) =>
                  page(item, rowClass, style, active, <span className="glim-nav-label">{item.label}</span>),
                )}
              </div>
            ))}
      </nav>
      <div className="glim-settings-page">
        <Back href={backHref} {...(backHref ? {} : { type: "button" })} className="glim-settings-back" onClick={open(null, !!backHref)}>
          <IconBack />
          <span>{label}</span>
        </Back>
        {children}
      </div>
    </div>
  );
}
