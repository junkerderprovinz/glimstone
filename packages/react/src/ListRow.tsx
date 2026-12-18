import { useRef, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { listRowStatus, menuPointUnder, takePageHue, type ListRowAction as CoreListRowAction, type ListRowMenu as CoreListRowMenu, type ListRowStatus } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { ContextMenu } from "./ContextMenu.tsx";
import { IconTipButton } from "./IconTipButton.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { glyphFor, IconMore, IconTrash, MarkSvg } from "./glyphs.tsx";

export type { ListRowStatus } from "@glimstone/core";
export type ListRowAction = CoreListRowAction<ReactNode>;
export type ListRowMenu = CoreListRowMenu<ReactNode>;

// One row of a list: a glyph tile, the name, badges, and at its end a More button
// for the rest and one quiet action, both in view (rule 6). A click
// handler makes the whole row a way into its object, by keyboard too. The
// other props of a <div> go to the row.

export interface ListRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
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
  tile?: ReactNode;
  /** What stands at the row's end at rest. */
  badges?: ReactNode;
  /** A row that differs from the rest, as a mark in the state colour with
   *  neutral words, in its own place before the value. The normal case passes
   *  nothing and stays quiet. */
  status?: ListRowStatus;
  /** The row's figure, such as a size, in a column of fixed width at its end,
   *  so a status beside it moves nothing. A unit in <small> stands quieter. */
  value?: ReactNode;
  /** A control of the row's own, such as its switch, before the action. Buttons go in `action` and `menu`. A press on it does not open the row. */
  actions?: ReactNode;
  /** The one action the row keeps in view, such as Run, as a quiet button. */
  action?: ListRowAction;
  /** Delete in view between the More button and the action, for a list whose rows are removed often, such as downloads. Its glyph alone, never in the fault colour. */
  remove?: ListRowAction;
  /** Every other action, such as pause, edit and delete, in the menu of the More button before the action. */
  menu?: ListRowMenu;
  /** The item's last runs as a RunStrip, just before the More button. A phone leaves it out for the name's room. */
  runs?: ReactNode;
  className?: string;
}

const stay = (e: MouseEvent) => e.stopPropagation();

function Status({ status }: { status: ListRowStatus }) {
  const { mark, live } = listRowStatus(status.tone);
  return (
    <span className="glim-list-row-status" data-tone={status.tone}>
      {mark ? <MarkSvg mark={mark} className="glim-status-mark" /> : <span className={live ? "glim-status-dot glim-live" : "glim-status-dot"} aria-hidden="true" />}
      <span>{status.label}</span>
      {status.tip && (
        <span className="glim-list-row-tip" onClick={stay}>
          <InfoBubble tip={status.tip} />
        </span>
      )}
    </span>
  );
}

// The row narrows its action to the glyph below this window width, as a connection row does.
const NARROW = 640;

export function ListRow({ name, tip, mono, meta, steady, tile, badges, status, value, actions, action, remove, menu, runs, className, onClick, onKeyDown, ...rest }: ListRowProps) {
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null);
  const more = useRef<HTMLElement | null>(null);
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(e);
    if (!onClick || e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    e.currentTarget.click();
  }
  const nameLine = (
    <span className={mono ? "glim-list-row-name glim-list-row-name--mono" : "glim-list-row-name"}>
      <span className="glim-list-row-title">{name}</span>
      {tip && (
        <span className="glim-list-row-tip" onClick={stay}>
          <InfoBubble tip={tip} />
        </span>
      )}
    </span>
  );
  const classes = ["glim-list-row", onClick && "glim-list-row--opens", steady && "glim-list-row--steady", className].filter(Boolean).join(" ");
  return (
    <div data-glim="ListRow" role="group" aria-label={name} tabIndex={onClick ? 0 : undefined} {...rest} onClick={onClick} onKeyDown={keys} className={classes}>
      {tile && <span className="glim-list-row-tile">{tile}</span>}
      {meta ? (
        <span className="glim-list-row-text">
          {nameLine}
          <span className="glim-list-row-meta">{meta}</span>
        </span>
      ) : (
        nameLine
      )}
      {(badges || status) && (
        <span className="glim-list-row-facts">
          {badges && <span className="glim-list-row-badges">{badges}</span>}
          {status && <Status status={status} />}
        </span>
      )}
      {value !== undefined && <span className="glim-list-row-value">{value}</span>}
      {actions && (
        <span className="glim-list-row-actions" onClick={stay}>
          {actions}
        </span>
      )}
      {/* The menu's clicks pass up the component tree through its portal, so it stands in here, where they stop short of the row. */}
      {(action || remove || menu || runs) && (
        <span className="glim-list-row-end" onClick={stay}>
          {runs && <span className="glim-list-row-runs">{runs}</span>}
          {menu && (
            <IconTipButton
              tip={menu.label}
              aria-haspopup="menu"
              ariaExpanded={menuAt !== null}
              className="glim-btn-bare glim-icon-btn glim-list-row-more"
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
          {remove && (
            <Button
              tone="subtle"
              compact
              label={remove.label}
              labelKey={remove.labelKey}
              glyph={remove.glyph ?? (remove.labelKey ? glyphFor(remove.labelKey) : undefined) ?? <IconTrash />}
              disabled={remove.disabled}
              title={remove.tip}
              onClick={remove.onClick}
            />
          )}
          {action && <Button tone="subtle" label={action.label} labelKey={action.labelKey} glyph={action.glyph} disabled={action.disabled} title={action.tip} compactBelow={NARROW} onClick={action.onClick} />}
        </span>
      )}
    </div>
  );
}
