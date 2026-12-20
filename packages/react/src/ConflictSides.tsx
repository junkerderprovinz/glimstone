import { useId, type ReactNode } from "react";
import {
  conflictSize,
  conflictView,
  fill,
  CONFLICT_SIDES_KEYS,
  type ConflictSide,
  type ConflictSidesLabelKeys,
  type ConflictSidesText,
  type ConflictVersion,
} from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";

export type { ConflictSide, ConflictSidesLabelKeys, ConflictSidesText, ConflictVersion } from "@glimstone/core";

// The two versions of a file in conflict ("The conflict sides" in the design
// language): each side's values with its own Keep, the newer side lit, what
// differs marked, and Keep both files centred under the two. The app names the
// file above it and carries out the choice.

export interface ConflictSidesProps {
  left: ConflictVersion;
  right: ConflictVersion;
  /** Called with the side to keep, or "both". */
  onKeep: (keep: ConflictSide | "both") => void;
  /** While the app carries out a choice: the buttons spin and take no press. */
  busy?: boolean;
  /** While another choice is under way elsewhere, so two cannot race. */
  disabled?: boolean;
  /** The words, `componentText(lang).conflictSides` or the app's own. */
  text: ConflictSidesText;
  /** The interface language, which writes the sizes and the dates. */
  lang: string;
  labelKeys?: Partial<ConflictSidesLabelKeys>;
}

function Differs({ on, children }: { on: boolean; children: ReactNode }) {
  return on ? <mark className="glim-conflict-differs">{children}</mark> : <>{children}</>;
}

export function ConflictSides({ left, right, onKeep, busy = false, disabled = false, text, lang, labelKeys }: ConflictSidesProps) {
  const keys: ConflictSidesLabelKeys = { ...CONFLICT_SIDES_KEYS, ...labelKeys };
  const id = useId();
  const { newer, differs } = conflictView(left, right);
  const dated = new Intl.DateTimeFormat(lang, { dateStyle: "full", timeStyle: "short" });
  const versions = { left, right };

  return (
    <div data-glim="ConflictSides" className="glim-conflict">
      <div className="glim-conflict-sides">
        {(["left", "right"] as const).map((side) => {
          const v = versions[side];
          const name = text[side];
          const size = conflictSize(v, text, lang);
          return (
            <section
              key={side}
              data-side={side}
              aria-labelledby={`${id}-${side}`}
              className={newer === side ? "glim-conflict-side glim-conflict-side--newer" : "glim-conflict-side"}
            >
              <div className="glim-conflict-holds">
                <div className="glim-conflict-head">
                  <span id={`${id}-${side}`} className="glim-eyebrow">
                    {name}
                  </span>
                  {(v.place || newer === side) && (
                    <div className="glim-conflict-place-row">
                      {v.place && (
                        <span dir="ltr" className="glim-conflict-place">
                          {v.place}
                        </span>
                      )}
                      {newer === side && <Badge tone="ok">{text.newer}</Badge>}
                    </div>
                  )}
                </div>
                <dl className="glim-conflict-values">
                  <dt>{text.size}</dt>
                  <dd>
                    <Differs on={differs.size}>
                      <span className={size.known ? "glim-num" : "glim-conflict-unknown"}>{size.text}</span>
                    </Differs>
                  </dd>
                  <dt>{text.changed}</dt>
                  <dd>
                    <Differs on={differs.changed}>{dated.format(v.modified)}</Differs>
                  </dd>
                  <dt>{text.namedNow}</dt>
                  <dd dir="ltr" className="glim-conflict-name">
                    {v.name}
                  </dd>
                </dl>
              </div>
              <Button
                label={text.keep}
                labelKey={keys[side]}
                title={fill(text.keepSide, { side: v.place ?? name })}
                tone={newer === side ? "accent" : "neutral"}
                busy={busy}
                disabled={busy || disabled}
                className="glim-conflict-keep"
                onClick={() => onKeep(side)}
              />
            </section>
          );
        })}
      </div>
      <div className="glim-conflict-both">
        <span className="glim-conflict-trash">{text.otherToTrash}</span>
        <Button label={text.keepBoth} labelKey={keys.both} busy={busy} disabled={busy || disabled} onClick={() => onKeep("both")} />
      </div>
    </div>
  );
}
