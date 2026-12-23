import { children, For, mergeProps, Show, splitProps, type JSX } from "solid-js";
import { hueVars, INSTANCE_CARD_TEXT, instanceEyebrow, type InstanceCardText, type InstanceFigure } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { css } from "./style.ts";

export type { InstanceFigure } from "@glimstone/core";

// One instance as a card on an app's Instances page, or one app of the
// fortress with a row for each place it runs ("The fortress" in the design
// language). The app's logo stands at the start, the name with its badges
// beside it, and the foot holds one line and Open, which leads to the details.

export interface InstanceCardProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "class" | "style"> {
  /** The app's logo on every card of the app: an inline `<svg>` in `currentColor`, which takes the ink of the tile, or an address, which keeps its colours. */
  logo?: string | JSX.Element;
  /** The device's name for an instance of this app, the app's name for another app. */
  name: string;
  /** The kind of instance, such as "Container". */
  eyebrow?: string;
  /** The system it runs on, such as "Unraid", after the kind. Left out when unknown. */
  system?: string;
  /** Badges after the name, such as the state. */
  badges?: JSX.Element;
  /** One quiet line of facts, joined with a dot. Empty ones are left out. */
  facts?: (string | undefined)[];
  /** A few numbers under the facts, each with its small label. */
  figures?: InstanceFigure[];
  /** What the card holds under the head, such as a row per instance or its roles. */
  children?: JSX.Element;
  /** The one line that matters most, at the start of the foot, such as the next run. */
  note?: string;
  /** Shows Open at the end of the foot, which leads to the instance's details. */
  onOpen?: () => void;
  /** The word on Open, in the app's language; componentText(lang).instanceCard. */
  text?: InstanceCardText;
  /** Buttons of the card's own, where it has no Open. */
  actions?: JSX.Element;
  /** The card's position in the rainbow, counted over the cards on the page. */
  hueIndex?: number;
  class?: string;
  style?: JSX.CSSProperties;
}

export function InstanceCard(props: InstanceCardProps) {
  const merged = mergeProps({ text: INSTANCE_CARD_TEXT }, props);
  const [own, rest] = splitProps(merged, ["logo", "name", "eyebrow", "system", "badges", "facts", "figures", "children", "note", "onOpen", "text", "actions", "hueIndex", "class", "style"]);
  const shown = () => own.facts?.filter(Boolean) ?? [];
  const brow = () => instanceEyebrow(own.eyebrow, own.system);
  const logo = children(() => own.logo);
  const badges = children(() => own.badges);
  const body = children(() => own.children);
  const actions = children(() => own.actions);
  // The foot stands in one of two places, so it is drawn where it is asked for.
  const acts = () =>
    own.note || actions() || own.onOpen ? (
      <div class="glim-instance-acts">
        <Show when={own.note}>
          <p class="glim-instance-note">{own.note}</p>
        </Show>
        {actions()}
        <Show when={own.onOpen}>{(open) => <Button label={own.text.open} labelKey="open" onClick={() => open()()} />}</Show>
      </div>
    ) : undefined;
  return (
    <div
      data-glim="InstanceCard"
      data-glim-title={own.name}
      {...rest}
      class={["glim-card glim-instance", own.hueIndex !== undefined && "glim-hue", own.class].filter(Boolean).join(" ")}
      style={own.hueIndex !== undefined ? { ...css(hueVars(own.hueIndex)), ...own.style } : own.style}
    >
      <div class="glim-instance-top">
        <Show
          when={typeof own.logo === "string"}
          fallback={
            <Show when={logo()}>
              <span class="glim-instance-mark" aria-hidden="true">
                {logo()}
              </span>
            </Show>
          }
        >
          <img class="glim-instance-mark" src={own.logo as string} alt="" draggable="false" />
        </Show>
        <div class="glim-instance-main">
          <div class="glim-instance-name">
            <h3 class="glim-instance-title">{own.name}</h3>
            <Show when={badges()}>
              <span class="glim-instance-badges">{badges()}</span>
            </Show>
          </div>
          <Show when={brow()}>
            <span class="glim-eyebrow">{brow()}</span>
          </Show>
          <Show when={shown().length > 0}>
            <p class="glim-instance-facts glim-num">{shown().join(" · ")}</p>
          </Show>
          <Show when={own.figures && own.figures.length > 0}>
            <dl class="glim-instance-figures">
              <For each={own.figures}>
                {(f) => (
                  <div>
                    <dt>{f.label}</dt>
                    <dd class="glim-num">{f.value}</dd>
                  </div>
                )}
              </For>
            </dl>
          </Show>
          <Show when={!body()}>{acts()}</Show>
        </div>
      </div>
      <Show when={body()}>
        <div class="glim-instance-body">{body()}</div>
        {acts()}
      </Show>
    </div>
  );
}
