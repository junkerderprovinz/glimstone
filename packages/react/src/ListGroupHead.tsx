import { useRef, useState, type CSSProperties, type LiHTMLAttributes, type MouseEvent } from "react";
import { LIST_GROUP_TEXT, badgeClassName, groupState, hueStyle, hueVars, menuPointUnder, takePageHue, type ListGroupText, type ListItemState } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { ContextMenu } from "./ContextMenu.tsx";
import { IconTipButton } from "./IconTipButton.tsx";
import { IconExpand, IconMore } from "./glyphs.tsx";
import type { ListRowAction, ListRowMenu } from "./ListRow.tsx";

// A group's heading in a grouped list, the top of the group's card: the name
// in the notch, and on its line the fold, how its items stand, a More button
// and one action. An open group without items says so under the line. It is
// one of the list's own items, so
// reorderList carries it like the rest, and an item let go on it joins the
// group. The other props of an <li> go to the heading.

export interface ListGroupHeadProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "children"> {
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
  className?: string;
}

const stay = (e: MouseEvent) => e.stopPropagation();

// The action narrows to its glyph below this window width, as a list row's does.
const NARROW = 640;

export function ListGroupHead({ name, items, folded, onFold, hue, place, action, menu, text = LIST_GROUP_TEXT, className, style, ...rest }: ListGroupHeadProps) {
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null);
  const more = useRef<HTMLElement | null>(null);
  const state = groupState(items);
  const own = hueStyle(hue);
  const vars = own ?? (place === undefined ? undefined : hueVars(place));
  const fold = text.fold(name, folded);
  const classes = ["glim-list-group-head", vars && "glim-hue", own && "glim-hue-own", className].filter(Boolean).join(" ");
  return (
    <li data-glim="ListGroupHead" data-folded={folded ? "" : undefined} {...rest} style={{ ...style, ...vars } as CSSProperties} className={classes}>
      <span className={`glim-list-group-name ${badgeClassName({ tone: "heading", size: "heading", wrap: true, inFlow: true })}`}>{name}</span>
      <button type="button" className="glim-btn-bare glim-list-group-fold" aria-expanded={!folded} aria-label={fold} title={fold} onClick={() => onFold(!folded)}>
        <IconExpand />
      </button>
      {state.state !== "empty" && (
        <span className="glim-list-group-state" data-state={state.state}>
          {text.state(state)}
        </span>
      )}
      {(action || menu) && (
        <span className="glim-list-group-end" onClick={stay}>
          {menu && (
            <IconTipButton
              tip={menu.label}
              aria-haspopup="menu"
              ariaExpanded={menuAt !== null}
              className="glim-btn-bare glim-icon-btn"
              onPointerEnter={(e) => takePageHue(e.currentTarget)}
              onFocusCapture={(e) => takePageHue(e.currentTarget)}
              onClick={(e) => {
                more.current = e.currentTarget;
                setMenuAt(menuAt ? null : menuPointUnder(e.currentTarget));
              }}
            >
              <IconMore />
            </IconTipButton>
          )}
          {menu && menuAt && <ContextMenu x={menuAt.x} y={menuAt.y} end items={menu.items} label={menu.label} opener={more.current} onClose={() => setMenuAt(null)} />}
          {action && <Button tone="subtle" label={action.label} labelKey={action.labelKey} glyph={action.glyph} disabled={action.disabled} compactBelow={NARROW} onClick={action.onClick} />}
        </span>
      )}
      {state.state === "empty" && !folded && <EmptyState nested title={text.state(state)} />}
    </li>
  );
}
