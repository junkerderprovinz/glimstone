import { children, createMemo, Index, mergeProps, onCleanup, onMount, Show, splitProps, type JSX } from "solid-js";
import { CONNECTION_STATE_TEXT, connectionButtons, connectionStateBadge, connectionTestFace, connectionTile, watchButtonRowAsk, type ConfirmAsk, type ConnectionAction as CoreConnectionAction, type ConnectionRowLabelKeys, type ConnectionRowText, type ConnectionState, type ConnectionStateText, type ConnectionTest, type TileMark } from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { BrandMark } from "./ReadmeButton.tsx";
import { IconCheck, IconClose, IconPencil, IconTrash } from "./glyphs.tsx";
import { css } from "./style.ts";

export type { ConnectionRowLabelKeys, ConnectionRowText, ConnectionState, ConnectionStateText, ConnectionTest } from "@glimstone/core";

export type ConnectionAction = CoreConnectionAction<JSX.Element>;

// A connected service or account as a compact row ("Connections" in the design
// language): its mark lit on a tile the row's whole height, its name with any
// badges and its state at the top right, one quiet line on where it leads, and
// at the end the app's own actions, then its test, edit and remove. A built-in
// button stands only where its handler is passed. The other props of a <div>
// go to the row.

export interface ConnectionRowProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "class"> {
  /** The service's name, also the row's accessible name. */
  name: string;
  /** A brand's mark from a catalog, which stands on its own colour, or one of the app's glyphs, which stands on the accent. */
  mark: TileMark | JSX.Element;
  /** What the name cannot say, as an "(i)" right after it, such as what changing a password does. */
  hint?: string;
  /** One quiet line under the name, such as who is signed in or where it connects. */
  status?: string;
  /** How the last check went, as a badge at the top right: Connected, Not checked, a limit, or Not connected. */
  state?: ConnectionState;
  /** The app's own words for the state, such as the limit only it can name. */
  stateLabel?: string;
  /** The words of the states, from `componentText(lang).connectionRow`. */
  stateText?: ConnectionStateText;
  /** Badges after the name, for a state that is not the normal case, such as a failed connection. */
  badges?: JSX.Element;
  /** More quiet lines under the status, such as what uses the connection. */
  children?: JSX.Element;
  /** A switch of the row, such as whether a service shows on the sign-in page, at the end of the name's line above the buttons. */
  control?: JSX.Element;
  /** Where the test stands: `busy` while it runs, then `tone` and a `title` with what it found. */
  test?: ConnectionTest;
  /** Buttons of the app's own, such as Mount, before Test, Edit and Remove, so those keep their places at the end. */
  actions?: ConnectionAction[];
  text: ConnectionRowText;
  labelKeys?: Partial<ConnectionRowLabelKeys>;
  onTest?: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
  /** Makes Remove ask on the first press, "Really remove?" or a question of the app's own. */
  removeAsk?: ConfirmAsk;
  /** What goes with the connection, in the bubble of Remove. */
  removeHint?: string;
  class?: string;
}

// On a phone the buttons show their glyphs alone, so they keep to one line.
const NARROW = 640;

export function ConnectionRow(props: ConnectionRowProps) {
  const [own, rest] = splitProps(mergeProps({ stateText: CONNECTION_STATE_TEXT }, props), ["name", "mark", "hint", "status", "state", "stateLabel", "stateText", "badges", "children", "control", "test", "actions", "text", "labelKeys", "onTest", "onEdit", "onRemove", "removeAsk", "removeHint", "class"]);
  // A glyph is drawn anew on every read, so the mark is read once.
  const mark = createMemo(() => own.mark);
  const tile = () => connectionTile(mark());
  const buttons = createMemo(() => connectionButtons(own, { test: <IconCheck />, edit: <IconPencil />, remove: <IconTrash /> }));
  // Read twice, to test and to draw, so it is resolved once.
  const badges = children(() => own.badges);
  const badge = () => connectionStateBadge(own.state, own.stateText, own.stateLabel);
  return (
    <div data-glim="ConnectionRow" role="group" aria-label={own.name} {...rest} class={["glim-well glim-connection", own.class].filter(Boolean).join(" ")}>
      <span class="glim-connection-tile" style={css(tile().style)} aria-hidden="true">
        <span class={tile().wordmark ? "glim-connection-mark glim-connection-mark--wordmark" : "glim-connection-mark"}>
          <Show when={tile().svg} fallback={mark() as JSX.Element}>
            {(svg) => <BrandMark svg={svg()} />}
          </Show>
        </span>
      </span>
      <div class="glim-connection-main">
        <div class="glim-connection-head">
          <Show when={own.hint} fallback={<span class="glim-connection-name">{own.name}</span>}>
            {(hint) => (
              <span class="glim-connection-name glim-connection-name--hint">
                <span class="glim-connection-words">{own.name}</span>
                <InfoBubble tip={hint()} />
              </span>
            )}
          </Show>
          <Show when={badges() || badge()}>
            <span class="glim-connection-badges">
              {badges()}
              <Show when={badge()}>{(b) => <Badge tone={b().tone}>{b().label}</Badge>}</Show>
            </span>
          </Show>
          {own.control}
        </div>
        <div class="glim-connection-foot">
          <div class="glim-connection-about">
            <Show when={own.status}>
              <p class="glim-connection-status">{own.status}</p>
            </Show>
            {own.children}
          </div>
          <Show when={buttons().length > 0}>
            <span ref={(el) => onMount(() => onCleanup(watchButtonRowAsk(el)))} class="glim-connection-actions">
              {/* Index keeps each button in place while its action changes, so focus stays on it. */}
              <Index each={buttons()}>
                {(b) => {
                  const face = () => connectionTestFace(b());
                  const button = mergeProps({ compactBelow: NARROW }, () => ({
                    label: b().label,
                    labelKey: b().labelKey,
                    glyph: face().outcome === "check" ? <IconCheck /> : face().outcome === "cross" ? <IconClose /> : b().glyph,
                    tone: face().tone,
                    busy: b().busy,
                    title: b().title,
                    disabled: b().disabled,
                    class: face().shake ? "glim-shake" : "",
                    "data-connection": b().id,
                    ...b().attrs,
                  }));
                  return (
                    <Show when={b().ask} fallback={<Button {...button} onClick={() => b().onClick()} />}>
                      {(ask) => <ConfirmButton {...button} {...ask()} onConfirm={() => b().onClick()} />}
                    </Show>
                  );
                }}
              </Index>
            </span>
          </Show>
        </div>
      </div>
    </div>
  );
}
