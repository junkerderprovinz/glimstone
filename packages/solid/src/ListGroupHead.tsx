import { createMemo, createSignal, mergeProps, Show, splitProps, type JSX } from "solid-js";
import { LIST_GROUP_TEXT, badgeClassName, groupState, hueStyle, hueVars, menuPointUnder, takePageHue, type ListGroupText, type ListItemState } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { ContextMenu } from "./ContextMenu.tsx";
import { IconTipButton } from "./IconTipButton.tsx";
import { IconExpand, IconMore } from "./glyphs.tsx";
import type { ListRowAction, ListRowMenu } from "./ListRow.tsx";
import { css } from "./style.ts";

// A group's heading in a grouped list, the top of the group's card: the name
// in the notch, and on its line the fold, how its items stand, a More button
// and one action. An open group without items says so under the line. It is
// one of the list's own items, so
// reorderList carries it like the rest, and an item let go on it joins the
// group. The other props of an <li> go to the heading.

export interface ListGroupHeadProps extends Omit<JSX.LiHTMLAttributes<HTMLLIElement>, "children" | "class" | "style"> {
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
  style?: JSX.CSSProperties;
}

const stay = (e: MouseEvent) => e.stopPropagation();
const reach = (e: Event) => takePageHue(e.currentTarget as HTMLElement);

// The action narrows to its glyph below this window width, as a list row's does.
const NARROW = 640;
const NAME = `glim-list-group-name ${badgeClassName({ tone: "heading", size: "heading", wrap: true, inFlow: true })}`;

export function ListGroupHead(props: ListGroupHeadProps) {
  const merged = mergeProps({ text: LIST_GROUP_TEXT }, props);
  const [own, rest] = splitProps(merged, ["name", "items", "folded", "onFold", "hue", "place", "action", "menu", "text", "class", "style"]);
  const [menuAt, setMenuAt] = createSignal<{ x: number; y: number } | null>(null);
  let more: HTMLElement | undefined;
  const ownHue = createMemo(() => hueStyle(own.hue));
  const vars = () => ownHue() ?? (own.place === undefined ? undefined : hueVars(own.place));
  const fold = () => own.text.fold(own.name, own.folded);
  const state = () => groupState(own.items);
  const classes = () => ["glim-list-group-head", vars() && "glim-hue", ownHue() && "glim-hue-own", own.class].filter(Boolean).join(" ");
  return (
    <li data-glim="ListGroupHead" data-folded={own.folded ? "" : undefined} {...rest} style={{ ...own.style, ...css(vars()) }} class={classes()}>
      <span class={NAME}>{own.name}</span>
      <button type="button" class="glim-btn-bare glim-list-group-fold" aria-expanded={!own.folded} aria-label={fold()} title={fold()} onClick={() => own.onFold(!own.folded)}>
        <IconExpand />
      </button>
      <Show when={state().state !== "empty"}>
        <span class="glim-list-group-state" data-state={state().state}>
          {own.text.state(state())}
        </span>
      </Show>
      <Show when={own.action || own.menu}>
        <span class="glim-list-group-end" onClick={stay}>
          <Show when={own.menu}>
            {(menu) => (
              <>
                <IconTipButton
                  tip={menu().label}
                  aria-haspopup="menu"
                  ariaExpanded={menuAt() !== null}
                  class="glim-btn-bare glim-icon-btn"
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
          <Show when={own.action}>
            {(action) => <Button tone="subtle" label={action().label} labelKey={action().labelKey} glyph={action().glyph} disabled={action().disabled} compactBelow={NARROW} onClick={() => action().onClick()} />}
          </Show>
        </span>
      </Show>
      <Show when={state().state === "empty" && !own.folded}>
        <EmptyState nested title={own.text.state(state())} />
      </Show>
    </li>
  );
}
