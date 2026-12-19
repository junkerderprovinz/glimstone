import { createUniqueId, For, mergeProps, Show, type JSX } from "solid-js";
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

function Differs(props: { on: boolean; children: JSX.Element }) {
  return (
    <Show when={props.on} fallback={props.children}>
      <mark class="glim-conflict-differs">{props.children}</mark>
    </Show>
  );
}

export function ConflictSides(props: ConflictSidesProps) {
  const merged = mergeProps({ busy: false, disabled: false }, props);
  const keys = (): ConflictSidesLabelKeys => ({ ...CONFLICT_SIDES_KEYS, ...merged.labelKeys });
  const id = createUniqueId();
  const view = () => conflictView(merged.left, merged.right);
  const dated = () => new Intl.DateTimeFormat(merged.lang, { dateStyle: "full", timeStyle: "short" });

  return (
    <div data-glim="ConflictSides" class="glim-conflict">
      <div class="glim-conflict-sides">
        <For each={["left", "right"] as const}>
          {(side) => {
            const v = () => merged[side];
            const name = () => merged.text[side];
            const newer = () => view().newer === side;
            return (
              <section
                data-side={side}
                aria-labelledby={`${id}-${side}`}
                class={newer() ? "glim-conflict-side glim-conflict-side--newer" : "glim-conflict-side"}
              >
                <div class="glim-conflict-holds">
                  <div class="glim-conflict-head">
                    <span id={`${id}-${side}`} class="glim-eyebrow">
                      {name()}
                    </span>
                    <Show when={v().place || newer()}>
                      <div class="glim-conflict-place-row">
                        <Show when={v().place}>
                          <span dir="ltr" class="glim-conflict-place">
                            {v().place}
                          </span>
                        </Show>
                        <Show when={newer()}>
                          <Badge tone="ok">{merged.text.newer}</Badge>
                        </Show>
                      </div>
                    </Show>
                  </div>
                  <dl class="glim-conflict-values">
                    <dt>{merged.text.size}</dt>
                    <dd>
                      <Differs on={view().differs.size}>
                        <span class={conflictSize(v(), merged.text, merged.lang).known ? "glim-num" : "glim-conflict-unknown"}>{conflictSize(v(), merged.text, merged.lang).text}</span>
                      </Differs>
                    </dd>
                    <dt>{merged.text.changed}</dt>
                    <dd>
                      <Differs on={view().differs.changed}>{dated().format(v().modified)}</Differs>
                    </dd>
                    <dt>{merged.text.namedNow}</dt>
                    <dd dir="ltr" class="glim-conflict-name">
                      {v().name}
                    </dd>
                  </dl>
                </div>
                <Button
                  label={merged.text.keep}
                  labelKey={keys()[side]}
                  title={fill(merged.text.keepSide, { side: v().place ?? name() })}
                  tone={newer() ? "accent" : "neutral"}
                  busy={merged.busy}
                  disabled={merged.busy || merged.disabled}
                  class="glim-conflict-keep"
                  onClick={() => merged.onKeep(side)}
                />
              </section>
            );
          }}
        </For>
      </div>
      <div class="glim-conflict-both">
        <Button label={merged.text.keepBoth} labelKey={keys().both} busy={merged.busy} disabled={merged.busy || merged.disabled} onClick={() => merged.onKeep("both")} />
        <span class="glim-conflict-trash">{merged.text.otherToTrash}</span>
      </div>
    </div>
  );
}
