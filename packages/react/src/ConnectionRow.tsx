import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { CONNECTION_STATE_TEXT, connectionButtons, connectionStateBadge, connectionTestFace, connectionTile, watchButtonRowAsk, type ConfirmAsk, type ConnectionAction as CoreConnectionAction, type ConnectionRowLabelKeys, type ConnectionRowText, type ConnectionState, type ConnectionStateText, type ConnectionTest, type TileMark } from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { BrandMark } from "./ReadmeButton.tsx";
import { IconCheck, IconClose, IconPencil, IconTrash } from "./glyphs.tsx";

export type { ConnectionRowLabelKeys, ConnectionRowText, ConnectionState, ConnectionStateText, ConnectionTest } from "@glimstone/core";

export type ConnectionAction = CoreConnectionAction<ReactNode>;

// A connected service or account as a compact row ("Connections" in the design
// language): its mark lit on a tile the row's whole height, its name with any
// badges and its state at the top right, one quiet line on where it leads, and
// at the end the app's own actions, then its test, edit and remove. A built-in
// button stands only where its handler is passed. The other props of a <div>
// go to the row.

export interface ConnectionRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The service's name, also the row's accessible name. */
  name: string;
  /** A brand's mark from a catalog, which stands on its own colour, or one of the app's glyphs, which stands on the accent. */
  mark: TileMark | ReactNode;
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
  badges?: ReactNode;
  /** More quiet lines under the status, such as what uses the connection. */
  children?: ReactNode;
  /** A switch of the row, such as whether a service shows on the sign-in page, at the end of the name's line above the buttons. */
  control?: ReactNode;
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
}

// On a phone the buttons show their glyphs alone, so they keep to one line.
const NARROW = 640;

export function ConnectionRow({ name, mark, hint, status, state, stateLabel, stateText = CONNECTION_STATE_TEXT, badges, children, control, test, actions, text, labelKeys, onTest, onEdit, onRemove, removeAsk, removeHint, className, ...rest }: ConnectionRowProps) {
  const tile = connectionTile(mark);
  const buttons = connectionButtons({ actions, test, text, labelKeys, onTest, onEdit, onRemove, removeAsk, removeHint }, { test: <IconCheck />, edit: <IconPencil />, remove: <IconTrash /> });
  const badge = connectionStateBadge(state, stateText, stateLabel);
  return (
    <div data-glim="ConnectionRow" role="group" aria-label={name} {...rest} className={["glim-well glim-connection", className].filter(Boolean).join(" ")}>
      <span className="glim-connection-tile" style={tile.style as CSSProperties | undefined} aria-hidden="true">
        <span className={tile.wordmark ? "glim-connection-mark glim-connection-mark--wordmark" : "glim-connection-mark"}>{tile.svg === undefined ? (mark as ReactNode) : <BrandMark svg={tile.svg} />}</span>
      </span>
      <div className="glim-connection-main">
        <div className="glim-connection-head">
          {hint ? (
            <span className="glim-connection-name glim-connection-name--hint">
              <span className="glim-connection-words">{name}</span>
              <InfoBubble tip={hint} />
            </span>
          ) : (
            <span className="glim-connection-name">{name}</span>
          )}
          {(badges || badge) && (
            <span className="glim-connection-badges">
              {badges}
              {badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
            </span>
          )}
          {control}
        </div>
        <div className="glim-connection-foot">
          <div className="glim-connection-about">
            {status && <p className="glim-connection-status">{status}</p>}
            {children}
          </div>
          {buttons.length > 0 && (
            <span ref={watchButtonRowAsk} className="glim-connection-actions">
              {buttons.map((b) => {
                const face = connectionTestFace(b);
                const own = {
                  label: b.label,
                  labelKey: b.labelKey,
                  glyph: face.outcome === "check" ? <IconCheck /> : face.outcome === "cross" ? <IconClose /> : b.glyph,
                  tone: face.tone,
                  busy: b.busy,
                  title: b.title,
                  disabled: b.disabled,
                  compactBelow: NARROW,
                  className: face.shake ? "glim-shake" : undefined,
                  "data-connection": b.id,
                  ...b.attrs,
                };
                return b.ask ? <ConfirmButton key={b.id} {...own} {...b.ask} onConfirm={b.onClick} /> : <Button key={b.id} {...own} onClick={b.onClick} />;
              })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
