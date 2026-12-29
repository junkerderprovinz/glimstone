<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { ConfirmAsk, ConnectionAction as CoreConnectionAction, ConnectionRowLabelKeys, ConnectionRowText, ConnectionState, ConnectionStateText, ConnectionTest, TileMark } from "@glimstone/core";

  export type { ConnectionRowLabelKeys, ConnectionRowText, ConnectionState, ConnectionStateText, ConnectionTest } from "@glimstone/core";

  export type ConnectionAction = CoreConnectionAction<Snippet>;

  export interface ConnectionRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "class"> {
    /** The service's name, also the row's accessible name. */
    name: string;
    /** A brand's mark from a catalog, which stands on its own colour, or one of the app's glyphs, which stands on the accent. */
    mark: TileMark | Snippet;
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
    badges?: Snippet;
    /** More quiet lines under the status, such as what uses the connection. */
    children?: Snippet;
    /** A switch of the row, such as whether a service shows on the sign-in page, at the end of the name's line above the buttons. */
    control?: Snippet;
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
</script>

<script lang="ts">
  import { CONNECTION_STATE_TEXT, connectionButtons, connectionStateBadge, connectionTestFace, connectionTile, watchButtonRowAsk } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import BrandMark from "./BrandMark.svelte";
  import Button from "./Button.svelte";
  import ConfirmButton from "./ConfirmButton.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import { IconCheck, IconClose, IconPencil, IconTrash } from "./glyphs.js";
  import { css } from "./style.js";

  // A connected service or account as a compact row ("Connections" in the design
  // language): its mark lit on a tile the row's whole height, its name with any
  // badges and its state at the top right, one quiet line on where it leads,
  // and at the end the app's own actions, then its test, edit and remove. A
  // built-in button stands only where its handler is passed. The other props of
  // a <div> go to the row.
  let { name, mark, hint, status, state, stateLabel, stateText = CONNECTION_STATE_TEXT, badges, children, control, test, actions, text, labelKeys, onTest, onEdit, onRemove, removeAsk, removeHint, class: className, ...rest }: ConnectionRowProps = $props();

  // On a phone the buttons show their glyphs alone, so they keep to one line.
  const NARROW = 640;

  const tile = $derived(connectionTile(mark));
  const badge = $derived(connectionStateBadge(state, stateText, stateLabel));
  const buttons = $derived(
    connectionButtons({ actions, test, text, labelKeys, onTest, onEdit, onRemove, removeAsk, removeHint }, { test: IconCheck, edit: IconPencil, remove: IconTrash }).map((b) => {
      const face = connectionTestFace(b);
      return {
        id: b.id,
        ask: b.ask,
        onClick: b.onClick,
        own: {
          label: b.label,
          labelKey: b.labelKey,
          glyph: face.outcome === "check" ? IconCheck : face.outcome === "cross" ? IconClose : b.glyph,
          tone: face.tone,
          busy: b.busy,
          title: b.title,
          disabled: b.disabled,
          compactBelow: NARROW,
          class: face.shake ? "glim-shake" : "",
          "data-connection": b.id,
          ...b.attrs,
        },
      };
    }),
  );
</script>

<div data-glim="ConnectionRow" role="group" aria-label={name} {...rest} class={["glim-well glim-connection", className].filter(Boolean).join(" ")}>
  <span class="glim-connection-tile" style={css(tile.style)} aria-hidden="true">
    <span class={tile.wordmark ? "glim-connection-mark glim-connection-mark--wordmark" : "glim-connection-mark"}>
      {#if tile.svg !== undefined}<BrandMark svg={tile.svg} />{:else}{@render (mark as Snippet)()}{/if}
    </span>
  </span>
  <div class="glim-connection-main">
    <div class="glim-connection-head">
      {#if hint}
        <span class="glim-connection-name glim-connection-name--hint">
          <span class="glim-connection-words">{name}</span>
          <InfoBubble tip={hint} />
        </span>
      {:else}
        <span class="glim-connection-name">{name}</span>
      {/if}
      {#if badges || badge}
        <span class="glim-connection-badges">
          {@render badges?.()}
          {#if badge}<Badge tone={badge.tone}>{badge.label}</Badge>{/if}
        </span>
      {/if}
      {@render control?.()}
    </div>
    <div class="glim-connection-foot">
      <div class="glim-connection-about">
        {#if status}<p class="glim-connection-status">{status}</p>{/if}{@render children?.()}
      </div>
      {#if buttons.length > 0}
        <span {@attach watchButtonRowAsk} class="glim-connection-actions">
          {#each buttons as b (b.id)}
            {#if b.ask}
              <ConfirmButton {...b.own} {...b.ask} onConfirm={b.onClick} />
            {:else}
              <Button {...b.own} onClick={b.onClick} />
            {/if}
          {/each}
        </span>
      {/if}
    </div>
  </div>
</div>
