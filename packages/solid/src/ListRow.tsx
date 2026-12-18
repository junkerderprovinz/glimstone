import { children, createSignal, Show, splitProps, type JSX } from "solid-js";
import { listRowStatus, menuPointUnder, takePageHue, type ListRowAction as CoreListRowAction, type ListRowMenu as CoreListRowMenu, type ListRowStatus } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { ContextMenu } from "./ContextMenu.tsx";
import { IconTipButton } from "./IconTipButton.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { glyphFor, IconMore, IconTrash, MarkSvg } from "./glyphs.tsx";

export type { ListRowStatus } from "@glimstone/core";
export type ListRowAction = CoreListRowAction<JSX.Element>;
export type ListRowMenu = CoreListRowMenu<JSX.Element>;

// One row of a list: a glyph tile, the name, badges, and at its end a More button
// for the rest and one quiet action, both in view (rule 6). A click
// handler makes the whole row a way into its object, by keyboard too. The
// other props of a <div> go to the row.

export interface ListRowProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "class"> {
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
  tile?: JSX.Element;
  /** What stands at the row's end at rest. */
  badges?: JSX.Element;
  /** A row that differs from the rest, as a mark in the state colour with
   *  neutral words, in its own place before the value. The normal case passes
   *  nothing and stays quiet. */
  status?: ListRowStatus;
  /** The row's figure, such as a size, in a column of fixed width at its end,
   *  so a status beside it moves nothing. A unit in <small> stands quieter. */
  value?: JSX.Element;
  /** A control of the row's own, such as its switch, before the action. Buttons go in `action` and `menu`. A press on it does not open the row. */
  actions?: JSX.Element;
  /** The one action the row keeps in view, such as Run, as a quiet button. */
  action?: ListRowAction;
  /** Delete in view between the More button and the action, for a list whose rows are removed often, such as downloads. Its glyph alone, never in the fault colour. */
  remove?: ListRowAction;
  /** Every other action, such as pause, edit and delete, in the menu of the More button before the action. */
  menu?: ListRowMenu;
  /** The item's last runs as a RunStrip, just before the More button. A phone leaves it out for the name's room. */
  runs?: JSX.Element;
  class?: string;
}

const stay = (e: MouseEvent) => e.stopPropagation();
const reach = (e: Event) => takePageHue(e.currentTarget as HTMLElement);

// The row narrows its action to the glyph below this window width, as a connection row does.
const NARROW = 640;

export function ListRow(props: ListRowProps) {
  const [own, rest] = splitProps(props, ["name", "tip", "mono", "meta", "steady", "tile", "badges", "status", "value", "actions", "action", "remove", "menu", "runs", "class", "onClick", "onKeyDown"]);
  const [menuAt, setMenuAt] = createSignal<{ x: number; y: number } | null>(null);
  let more: HTMLElement | undefined;
  const keys: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    if (typeof own.onKeyDown === "function") own.onKeyDown(e);
    if (!own.onClick || e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    e.currentTarget.click();
  };
  // Each is read twice, to test and to draw, so it is resolved once.
  const tile = children(() => own.tile);
  const badges = children(() => own.badges);
  const actions = children(() => own.actions);
  const value = children(() => own.value);
  const runs = children(() => own.runs);
  const nameLine = () => (
    <span class={own.mono ? "glim-list-row-name glim-list-row-name--mono" : "glim-list-row-name"}>
      <span class="glim-list-row-title">{own.name}</span>
      <Show when={own.tip}>
        {(tip) => (
          <span class="glim-list-row-tip" onClick={stay}>
            <InfoBubble tip={tip()} />
          </span>
        )}
      </Show>
    </span>
  );
  const classes = () => ["glim-list-row", own.onClick && "glim-list-row--opens", own.steady && "glim-list-row--steady", own.class].filter(Boolean).join(" ");
  return (
    <div data-glim="ListRow" role="group" aria-label={own.name} tabIndex={own.onClick ? 0 : undefined} {...rest} onClick={own.onClick} onKeyDown={keys} class={classes()}>
      <Show when={tile()}>
        <span class="glim-list-row-tile">{tile()}</span>
      </Show>
      <Show when={own.meta} fallback={nameLine()}>
        <span class="glim-list-row-text">
          {nameLine()}
          <span class="glim-list-row-meta">{own.meta}</span>
        </span>
      </Show>
      <Show when={badges() || own.status}>
        <span class="glim-list-row-facts">
          <Show when={badges()}>
            <span class="glim-list-row-badges">{badges()}</span>
          </Show>
          <Show when={own.status}>
            {(status) => (
              <span class="glim-list-row-status" data-tone={status().tone}>
                <Show when={listRowStatus(status().tone).mark} fallback={<span class={listRowStatus(status().tone).live ? "glim-status-dot glim-live" : "glim-status-dot"} aria-hidden="true" />}>
                  {(mark) => <MarkSvg mark={mark()} class="glim-status-mark" />}
                </Show>
                <span>{status().label}</span>
                <Show when={status().tip}>
                  {(tip) => (
                    <span class="glim-list-row-tip" onClick={stay}>
                      <InfoBubble tip={tip()} />
                    </span>
                  )}
                </Show>
              </span>
            )}
          </Show>
        </span>
      </Show>
      <Show when={value() !== undefined && value() !== null}>
        <span class="glim-list-row-value">{value()}</span>
      </Show>
      <Show when={actions()}>
        <span class="glim-list-row-actions" onClick={stay}>
          {actions()}
        </span>
      </Show>
      {/* The menu's clicks reach the row through its portal, so it stands in here, where they stop short of the row. */}
      <Show when={own.action || own.remove || own.menu || runs()}>
        <span class="glim-list-row-end" onClick={stay}>
          <Show when={runs()}>
            <span class="glim-list-row-runs">{runs()}</span>
          </Show>
          <Show when={own.menu}>
            {(menu) => (
              <>
                <IconTipButton
                  tip={menu().label}
                  aria-haspopup="menu"
                  ariaExpanded={menuAt() !== null}
                  class="glim-btn-bare glim-icon-btn glim-list-row-more"
                  onPointerEnter={reach}
                  onFocusIn={reach}
                  onClick={(e) => {
                    more = e.currentTarget;
                    setMenuAt(menuAt() ? null : menuPointUnder(e.currentTarget));
                  }}
                >
                  <IconMore />
                </IconTipButton>
                <Show when={menuAt()}>
                  {(at) => <ContextMenu x={at().x} y={at().y} end items={menu().items} label={menu().label} opener={more} onClose={() => setMenuAt(null)} />}
                </Show>
              </>
            )}
          </Show>
          <Show when={own.remove}>
            {(remove) => (
              <Button
                tone="subtle"
                compact
                label={remove().label}
                labelKey={remove().labelKey}
                glyph={remove().glyph ?? (remove().labelKey ? glyphFor(remove().labelKey!) : undefined) ?? <IconTrash />}
                disabled={remove().disabled}
                title={remove().tip}
                onClick={() => remove().onClick()}
              />
            )}
          </Show>
          <Show when={own.action}>
            {(action) => <Button tone="subtle" label={action().label} labelKey={action().labelKey} glyph={action().glyph} disabled={action().disabled} title={action().tip} compactBelow={NARROW} onClick={() => action().onClick()} />}
          </Show>
        </span>
      </Show>
    </div>
  );
}
