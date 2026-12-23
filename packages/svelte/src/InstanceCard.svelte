<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { InstanceCardText, InstanceFigure } from "@glimstone/core";

  export type { InstanceFigure } from "@glimstone/core";

  export interface InstanceCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> {
    /** The app's logo on every card of the app: an inline `<svg>` in `currentColor`, which takes the ink of the tile, or an address, which keeps its colours. */
    logo?: string | Snippet;
    /** The device's name for an instance of this app, the app's name for another app. */
    name: string;
    /** The kind of instance, such as "Container". */
    eyebrow?: string;
    /** The system it runs on, such as "Unraid", after the kind. Left out when unknown. */
    system?: string;
    /** Badges after the name, such as the state. */
    badges?: Snippet;
    /** One quiet line of facts, joined with a dot. Empty ones are left out. */
    facts?: (string | undefined)[];
    /** A few numbers under the facts, each with its small label. */
    figures?: InstanceFigure[];
    /** What the card holds under the head, such as a row per instance or its roles. */
    children?: Snippet;
    /** The one line that matters most, at the start of the foot, such as the next run. */
    note?: string;
    /** Shows Open at the end of the foot, which leads to the instance's details. */
    onOpen?: () => void;
    /** The word on Open, in the app's language; componentText(lang).instanceCard. */
    text?: InstanceCardText;
    /** Buttons of the card's own, where it has no Open. */
    actions?: Snippet;
    /** The card's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
    class?: string;
  }
</script>

<script lang="ts">
  import { hueVars, INSTANCE_CARD_TEXT, instanceEyebrow } from "@glimstone/core";
  import Button from "./Button.svelte";
  import { css } from "./style.js";

  // One instance as a card on an app's Instances page, or one app of the
  // fortress with a row for each place it runs ("The fortress" in the design
  // language). The app's logo stands at the start, the name with its badges
  // beside it, and the foot holds one line and Open, which leads to the details.
  let { logo, name, eyebrow, system, badges, facts, figures, children, note, onOpen, text = INSTANCE_CARD_TEXT, actions, hueIndex, class: className, style, ...rest }: InstanceCardProps = $props();

  const shown = $derived(facts?.filter(Boolean) ?? []);
  const brow = $derived(instanceEyebrow(eyebrow, system));
  const styleText = $derived(hueIndex !== undefined ? [css(hueVars(hueIndex)), style].filter(Boolean).join("; ") : style);
</script>

{#snippet acts()}
  {#if note || actions || onOpen}
    <div class="glim-instance-acts">
      {#if note}<p class="glim-instance-note">{note}</p>{/if}
      {@render actions?.()}
      {#if onOpen}<Button label={text.open} labelKey="open" onClick={onOpen} />{/if}
    </div>
  {/if}
{/snippet}

<div
  data-glim="InstanceCard"
  data-glim-title={name}
  {...rest}
  class={["glim-card glim-instance", hueIndex !== undefined && "glim-hue", className].filter(Boolean).join(" ")}
  style={styleText}
>
  <div class="glim-instance-top">
    {#if typeof logo === "string"}
      <img class="glim-instance-mark" src={logo} alt="" draggable="false" />
    {:else if logo}
      <span class="glim-instance-mark" aria-hidden="true">{@render logo()}</span>
    {/if}
    <div class="glim-instance-main">
      <div class="glim-instance-name">
        <h3 class="glim-instance-title">{name}</h3>
        {#if badges}<span class="glim-instance-badges">{@render badges()}</span>{/if}
      </div>
      {#if brow}<span class="glim-eyebrow">{brow}</span>{/if}
      {#if shown.length > 0}<p class="glim-instance-facts glim-num">{shown.join(" · ")}</p>{/if}
      {#if figures && figures.length > 0}
        <dl class="glim-instance-figures">
          {#each figures as f (f.label)}
            <div>
              <dt>{f.label}</dt>
              <dd class="glim-num">{f.value}</dd>
            </div>
          {/each}
        </dl>
      {/if}
      {#if !children}{@render acts()}{/if}
    </div>
  </div>
  {#if children}
    <div class="glim-instance-body">{@render children()}</div>
    {@render acts()}
  {/if}
</div>
