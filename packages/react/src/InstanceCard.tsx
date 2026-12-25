import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { brandTileVars, hueVars, INSTANCE_CARD_TEXT, instanceEyebrow, logoMask, pressesCard, watchButtonRowFit, type InstanceCardText, type InstanceFigure } from "@glimstone/core";
import { Button } from "./Button.tsx";

export type { InstanceFigure } from "@glimstone/core";

// One instance as a card on an app's Instances page, or one app of the
// fortress with a row for each place it runs ("The fortress" in the design
// language). The app's logo stands at the start, the name with its badges
// beside it, and the foot holds one line and Open, which leads to the details.

export interface InstanceCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The app's logo on every card of the app: an inline `<svg>` in `currentColor` or an address. Either way its shape stands in the ink of the tile. */
  logo?: string | ReactNode;
  /** The device's name for an instance of this app, the app's name for another app. */
  name: string;
  /** The kind of instance, such as "Container". */
  eyebrow?: string;
  /** The system it runs on, such as "Unraid", after the kind. Left out when unknown. */
  system?: string;
  /** Badges after the name, such as the state. */
  badges?: ReactNode;
  /** One quiet line of facts, joined with a dot. Empty ones are left out. */
  facts?: (string | undefined)[];
  /** A line that says what went wrong, up to three rows of it, such as why the instance does not answer. */
  problem?: string;
  /** A few numbers under the facts, each with its small label. */
  figures?: InstanceFigure[];
  /** What the card holds under the head, such as a row per instance or its roles. */
  children?: ReactNode;
  /** The one line that matters most, at the start of the foot, such as the next run. */
  note?: string;
  /** Shows Open at the end of the foot, which leads to the instance's details. */
  onOpen?: () => void;
  /** The word on Open, in the app's language; componentText(lang).instanceCard. */
  text?: InstanceCardText;
  /** Buttons of the card's own before Open, or in its place. */
  actions?: ReactNode;
  /** Marks the card while its place elsewhere is pointed at, such as its node in a drawing of the network. */
  lit?: boolean;
  /** Opens the instance from anywhere on the card, as on a phone. Open stays the button a keyboard reaches. */
  opensWhole?: boolean;
  /** The card's position in the rainbow, counted over the cards on the page. */
  hueIndex?: number;
  /** The colour of the logo of an app that is not one of the house's. Its tile takes it, with its logo in the ink that reads on it. */
  brand?: string;
}

export function InstanceCard({ logo, name, eyebrow, system, badges, facts, figures, children, note, onOpen, text = INSTANCE_CARD_TEXT, actions, problem, lit, opensWhole, hueIndex, brand, className, style, onClick, ...rest }: InstanceCardProps) {
  const shown = facts?.filter(Boolean) ?? [];
  const brow = instanceEyebrow(eyebrow, system);
  const acts = (note || actions || onOpen) && (
    <div ref={watchButtonRowFit} className="glim-instance-acts">
      {note && <p className="glim-instance-note">{note}</p>}
      {actions}
      {onOpen && <Button label={text.open} labelKey="open" onClick={onOpen} />}
    </div>
  );
  return (
    <div
      data-glim="InstanceCard"
      data-glim-title={name}
      {...rest}
      data-lit={lit ? "" : undefined}
      data-opens={opensWhole && onOpen ? "" : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (opensWhole && pressesCard(e.target)) onOpen?.();
      }}
      className={["glim-card glim-instance", hueIndex !== undefined && "glim-hue", className].filter(Boolean).join(" ")}
      style={{ ...(hueIndex !== undefined && hueVars(hueIndex)), ...(brand && brandTileVars(brand)), ...style } as CSSProperties}
    >
      <div className="glim-instance-top">
        {typeof logo === "string" ? (
          <span className="glim-instance-mark" aria-hidden="true">
            <span className="glim-instance-logo" style={{ maskImage: logoMask(logo) }} />
          </span>
        ) : (
          logo && (
            <span className="glim-instance-mark" aria-hidden="true">
              {logo}
            </span>
          )
        )}
        <div className="glim-instance-main">
          <div className="glim-instance-name">
            <h3 className="glim-instance-title">{name}</h3>
            {badges && <span className="glim-instance-badges">{badges}</span>}
          </div>
          {brow && <span className="glim-eyebrow">{brow}</span>}
          {shown.length > 0 && <p className="glim-instance-facts glim-num">{shown.join(" · ")}</p>}
          {problem && <p className="glim-instance-problem">{problem}</p>}
          {figures && figures.length > 0 && (
            <dl className="glim-instance-figures">
              {figures.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd className="glim-num">
                    <bdi>{f.value}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {!children && acts}
        </div>
      </div>
      {children && <div className="glim-instance-body">{children}</div>}
      {children && acts}
    </div>
  );
}
