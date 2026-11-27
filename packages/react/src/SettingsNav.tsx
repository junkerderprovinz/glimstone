import { useId, type CSSProperties, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { opensInApp, settingsNavView } from "@glimstone/core";
import { IconBack, IconForward } from "./glyphs.tsx";

// The pages of a settings area as a light list in a column of its own, and the
// page beside it. Below 36rem of its own width it becomes a phone's two steps:
// the groups with their rows, and a page with a back link to them. The other
// props of a <div> go to the root.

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
  /** The page that is showing. */
  children?: ReactNode;
}

export function SettingsNav({ groups, value, onChange, label, backHref, children, className = "", ...rest }: SettingsNavProps) {
  const id = useId();
  const view = settingsNavView(groups, value);
  const open = (next: string | null, link: boolean) => (e: MouseEvent) => {
    if (!onChange || (link && !opensInApp(e))) return;
    e.preventDefault();
    if (next !== value) onChange(next);
  };
  const Back = (backHref ? "a" : "button") as "a";
  return (
    <div data-glim="SettingsNav" {...rest} data-root={view.root ? "" : undefined} className={`glim-settings ${className}`.trim()}>
      <nav className="glim-settings-nav" aria-label={label}>
        {view.groups.map((g, i) => (
          <div key={g.title} className="glim-settings-group" role="group" aria-labelledby={`${id}-${i}`}>
            <div id={`${id}-${i}`} className="glim-settings-group-title">
              {g.title}
            </div>
            {g.rows.map(({ item, className: rowClass, style: hue, active }) => {
              const Row = (item.href ? "a" : "button") as "a";
              return (
                <Row
                  key={item.id}
                  href={item.href}
                  {...(item.href ? {} : { type: "button" })}
                  className={rowClass}
                  style={hue as CSSProperties}
                  aria-current={active ? "page" : undefined}
                  onClick={open(item.id, !!item.href)}
                >
                  {item.glyph}
                  <span className="glim-nav-label">{item.label}</span>
                  <span className="glim-settings-chevron" aria-hidden="true">
                    <IconForward />
                  </span>
                </Row>
              );
            })}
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
