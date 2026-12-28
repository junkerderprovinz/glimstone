<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { CryptoCoin, CryptoNetwork } from "@glimstone/core";

  export type { CryptoCoin, CryptoNetwork } from "@glimstone/core";

  export interface CryptoDonateDialogProps {
    /** The coins on offer. See the rule at the top of this component. */
    coins: CryptoCoin[];
    /** What is shown right now. The app owns this, so it can remember it. */
    coin: CryptoCoin;
    network: CryptoNetwork;
    /** Picking a coin lands on that coin's first network rather than keeping the
     *  previous chain, which the donor never checked against the new coin. */
    onPick: (coin: CryptoCoin, network: CryptoNetwork) => void;
    text: {
      title: string;
      /** The app's appeal, the same in every giving window. */
      appeal: string;
      /** One sentence saying what to do: pick a currency and a network, then scan
       *  or copy. */
      intro: string;
      /** The label over the chain row ("Networks"). */
      networks: string;
      copyLabel: string;
      closeLabel: string;
    };
    /** Draws the address in place of the window's own QR code. */
    renderQr?: Snippet<[string]>;
    /** Draws a coin's mark in place of the core's. */
    renderMark?: Snippet<[CryptoCoin]>;
    /** Copy the address and say so in a toast, in the app's own words. */
    onCopy: (coin: CryptoCoin, network: CryptoNetwork) => void;
    onClose: () => void;
    /** The window's own card, bound with `bind:ref`, for the app's Escape handling and focus trap. */
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import { coinTile, hueVars, qrCode, type TileMark } from "@glimstone/core";
  import { CRYPTO_MARKS } from "@glimstone/core/cryptoMarks";
  import { useLabelMode } from "./engines.svelte.js";
  import { css } from "./style.js";
  import BrandMark from "./BrandMark.svelte";
  import Button from "./Button.svelte";
  import { IconClose } from "./glyphs.js";
  import WindowLead from "./WindowLead.svelte";

  // The window for giving from a crypto wallet.
  //
  // Every network a donor can pick carries its own address, so a chain the
  // recipient cannot receive on cannot be offered: one 0x address listed under
  // "Tether" beside Tron would lose the money of anyone who picked Tron. The donor
  // picks the coin first and the chain second, each in its own row. The address
  // sits above the picker, since it is what the window is opened for.
  //
  // The component holds no state and touches no `document`; the app owns the
  // selection, Escape, the portal and the toast. The window draws the address as
  // a QR code and a coin's mark from the core's set by itself; `renderQr` and
  // `renderMark` let an app draw its own instead.
  let { coins, coin, network, onPick, text, renderQr, renderMark, onCopy, onClose, ref = $bindable(null) }: CryptoDonateDialogProps = $props();

  // `reactive` shows both mark and ticker here: somebody searching a grid of
  // coins should not have to hover every tile to find USDT.
  const mode = useLabelMode("buttons");
  const showMark = $derived(mode.current !== "text");
  const showTicker = $derived(mode.current !== "glyph");
  const MARKS: Record<string, TileMark | undefined> = CRYPTO_MARKS;
  const code = $derived(qrCode(network.address));
  const coinIndex = $derived(coins.findIndex((c) => c.id === coin.id));
  const tile = $derived(coinTile(coins, coin));

  // A coin's rainbow position and its own colour, which its tile and its chosen chain both wear.
  function coinColour(own: CryptoCoin["tile"], index: number) {
    return css({ ...hueVars(index), ...(own && { "--tile": own.color, "--tile-ink": own.ink }) });
  }
</script>

{#snippet mark(c: CryptoCoin)}
  {#if renderMark}{@render renderMark(c)}{:else if MARKS[c.id]}<BrandMark svg={MARKS[c.id]!.svg} hover={MARKS[c.id]!.hover} />{/if}
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
  class="glim-modal-backdrop"
  onclick={(e) => {
    if (e.target === e.currentTarget) onClose();
  }}
>
  <div
    data-glim="CryptoDonateDialog"
    data-glim-title={text.title}
    bind:this={ref}
    tabindex={-1}
    role="dialog"
    aria-modal="true"
    aria-labelledby="cryptodonate-title"
    class="glim-modal-card glim-window glim-window--picture"
  >
    <WindowLead id="cryptodonate-title" named title={text.title} sub={text.appeal} hint={text.intro}>
      {#snippet picture()}
        <span class="glim-window-logo" style={tile && css({ "--tile": tile.color, "--tile-ink": tile.ink })}>{@render mark(coin)}</span>
      {/snippet}
    </WindowLead>

    <div class="glim-give-body glim-give-body--scroll">
      <div class="glim-give-well">
        {#if renderQr}
          {@render renderQr(network.address)}
        {:else}
          <!-- A camera reads dark modules on a light ground, so these two colours stay put in every theme. -->
          <svg class="glim-give-qr" aria-hidden="true" viewBox="-4 -4 {code.size + 8} {code.size + 8}" shape-rendering="crispEdges">
            <rect x={-4} y={-4} width={code.size + 8} height={code.size + 8} fill="#ffffff" />
            <path d={code.path} fill="#161616" />
          </svg>
        {/if}
        <!-- Never shortened, since an address is checked by eye before sending.
             `dir="ltr"` keeps it left-to-right in a right-to-left interface. -->
        <p dir="ltr" class="glim-give-address">{network.address}</p>
        <!-- The chain row sits directly under the address it changes, and shows
             even for a coin with one chain because it also says which network
             the address belongs to. Chain names stay words in every label mode.
             The chosen chain wears its coin's colour, or its coin's rainbow
             position, since another hue would name another coin. -->
        <div class="glim-give-networks" role="listbox" aria-label={text.networks}>
          {#each coin.networks as n (n.id)}
            <button
              type="button"
              role="option"
              aria-selected={n.id === network.id}
              onclick={() => onPick(coin, n)}
              style={coinColour(tile, coinIndex)}
              class={`glim-give-network glim-hue${
                n.id === network.id ? (tile ? " glim-active glim-give-network--own" : " glim-active") : ""
              }`}
            >
              {n.name}
            </button>
          {/each}
        </div>
        {#if network.note}<p class="glim-give-note">{network.note}</p>{/if}
        <!-- Takes the coin's rainbow position, so in rainbow mode it matches the
             tile the address came from. -->
        <Button
          label={text.copyLabel}
          labelKey="common.copy"
          tone="accent"
          hueIndex={coinIndex}
          onClick={() => onCopy(coin, network)}
        />
      </div>

      <!-- `.glim-hue-icon` lights the mark in the coin's hue when the tile is
           reached while the ticker is shown, and is dropped in glyph mode, where
           only the fill of an icon-only tile carries colour. -->
      <div class="glim-give-coins" role="listbox" aria-label={text.title}>
        {#each coins as c, i (c.id)}
          {@const picked = c.id === coin.id}
          <button
            type="button"
            role="option"
            aria-selected={picked}
            aria-label={`${c.symbol}, ${c.name}`}
            title={c.name}
            onclick={() => onPick(c, c.networks[0]!)}
            style={coinColour(c.tile, i)}
            class={`glim-give-coin ${showTicker ? "glim-hue glim-hue-icon" : "glim-hue"} ${
              picked ? (c.tile ? "glim-active glim-give-coin--own" : "glim-active") : c.tile ? "glim-brand-tile" : ""
            }`}
          >
            {#if showMark}
              {@render mark(c)}
            {/if}
            {#if showTicker}<span class="glim-give-ticker">{c.symbol}</span>{/if}
          </button>
        {/each}
      </div>
    </div>

    <div class="glim-modal-foot">
      <Button label={text.closeLabel} labelKey="common.close" glyph={IconClose} tone="neutral" onClick={onClose} />
    </div>
  </div>
</div>
