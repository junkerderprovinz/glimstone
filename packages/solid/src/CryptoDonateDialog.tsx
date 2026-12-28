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
import { For, Show, type JSX } from "solid-js";
import { coinTile, hueVars, qrCode, type CryptoCoin, type CryptoNetwork, type TileMark } from "@glimstone/core";
import { CRYPTO_MARKS } from "@glimstone/core/cryptoMarks";
import { Button } from "./Button.tsx";
import { IconClose } from "./glyphs.tsx";
import { BrandMark } from "./ReadmeButton.tsx";
import { useLabelMode } from "./engines.ts";
import { css } from "./style.ts";
import { WindowLead } from "./WindowLead.tsx";

export type { CryptoCoin, CryptoNetwork } from "@glimstone/core";

export interface CryptoDonateDialogProps {
  /** The coins on offer. See the rule at the top of this file. */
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
  renderQr?: (value: string) => JSX.Element;
  /** Draws a coin's mark in place of the core's. */
  renderMark?: (coin: CryptoCoin) => JSX.Element;
  /** Copy the address and say so in a toast, in the app's own words. */
  onCopy: (coin: CryptoCoin, network: CryptoNetwork) => void;
  onClose: () => void;
  /** The window's own card, for the app's Escape handling and focus trap. */
  ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
}

const MARKS: Record<string, TileMark | undefined> = CRYPTO_MARKS;

// A camera reads dark modules on a light ground, so these two colours stay put in every theme.
function AddressQr(props: { value: string }) {
  const code = () => qrCode(props.value);
  const side = () => code().size + 8;
  return (
    <svg class="glim-give-qr" aria-hidden="true" viewBox={`-4 -4 ${side()} ${side()}`} shape-rendering="crispEdges">
      <rect x={-4} y={-4} width={side()} height={side()} fill="#ffffff" />
      <path d={code().path} fill="#161616" />
    </svg>
  );
}

function CoinMark(props: { coin: CryptoCoin; renderMark?: (coin: CryptoCoin) => JSX.Element }) {
  return (
    <Show when={!props.renderMark} fallback={props.renderMark!(props.coin)}>
      <Show when={MARKS[props.coin.id]}>{(mark) => <BrandMark svg={mark().svg} hover={mark().hover} />}</Show>
    </Show>
  );
}

// The chosen coin at the head of the window, on a band in its own colour.
function CoinLogo(props: { coin: CryptoCoin; tile: CryptoCoin["tile"]; renderMark?: (coin: CryptoCoin) => JSX.Element }) {
  return (
    <span class="glim-window-logo" style={props.tile && css({ "--tile": props.tile.color, "--tile-ink": props.tile.ink })}>
      <CoinMark coin={props.coin} renderMark={props.renderMark} />
    </span>
  );
}

// A coin's rainbow position and its own colour, which its tile and its chosen chain both wear.
function coinColour(tile: CryptoCoin["tile"], index: number) {
  return css({ ...hueVars(index), ...(tile && { "--tile": tile.color, "--tile-ink": tile.ink }) });
}

export function CryptoDonateDialog(props: CryptoDonateDialogProps) {
  // `reactive` shows both mark and ticker here: somebody searching a grid of
  // coins should not have to hover every tile to find USDT.
  const mode = useLabelMode("buttons");
  const showMark = () => mode() !== "text";
  const showTicker = () => mode() !== "glyph";
  const coinIndex = () => props.coins.findIndex((c) => c.id === props.coin.id);
  const tile = () => coinTile(props.coins, props.coin);
  return (
    <div
      class="glim-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      <div
        data-glim="CryptoDonateDialog"
        data-glim-title={props.text.title}
        ref={props.ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cryptodonate-title"
        class="glim-modal-card glim-window glim-window--picture"
      >
        <WindowLead
          id="cryptodonate-title"
          named
          picture={<CoinLogo coin={props.coin} tile={tile()} renderMark={props.renderMark} />}
          title={props.text.title}
          sub={props.text.appeal}
          hint={props.text.intro}
        />

        <div class="glim-give-body glim-give-body--scroll">
          <div class="glim-give-well">
            <Show when={props.renderQr} fallback={<AddressQr value={props.network.address} />}>
              {(render) => render()(props.network.address)}
            </Show>
            {/* Never shortened, since an address is checked by eye before
                sending. `dir="ltr"` keeps it left-to-right in a right-to-left
                interface. */}
            <p dir="ltr" class="glim-give-address">
              {props.network.address}
            </p>
            {/* The chain row sits directly under the address it changes, and
                shows even for a coin with one chain because it also says which
                network the address belongs to. Chain names stay words in every
                label mode. The chosen chain wears its coin's colour, or its
                coin's rainbow position, since another hue would name another
                coin. */}
            <div class="glim-give-networks" role="listbox" aria-label={props.text.networks}>
              <For each={props.coin.networks}>
                {(n) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={n.id === props.network.id}
                    onClick={() => props.onPick(props.coin, n)}
                    style={coinColour(tile(), coinIndex())}
                    class={`glim-give-network glim-hue${
                      n.id === props.network.id ? (tile() ? " glim-active glim-give-network--own" : " glim-active") : ""
                    }`}
                  >
                    {n.name}
                  </button>
                )}
              </For>
            </div>
            <Show when={props.network.note}>
              <p class="glim-give-note">{props.network.note}</p>
            </Show>
            {/* Takes the coin's rainbow position, so in rainbow mode it matches
                the tile the address came from. */}
            <Button
              label={props.text.copyLabel}
              labelKey="common.copy"
              tone="accent"
              hueIndex={coinIndex()}
              onClick={() => props.onCopy(props.coin, props.network)}
            />
          </div>

          {/* `.glim-hue-icon` lights the mark in the coin's hue when the tile is
              reached while the ticker is shown, and is dropped in glyph mode, where
              only the fill of an icon-only tile carries colour. */}
          <div class="glim-give-coins" role="listbox" aria-label={props.text.title}>
            <For each={props.coins}>
              {(c, i) => {
                const picked = () => c.id === props.coin.id;
                return (
                  <button
                    type="button"
                    role="option"
                    aria-selected={picked()}
                    aria-label={`${c.symbol}, ${c.name}`}
                    title={c.name}
                    onClick={() => props.onPick(c, c.networks[0]!)}
                    style={coinColour(c.tile, i())}
                    class={`glim-give-coin ${showTicker() ? "glim-hue glim-hue-icon" : "glim-hue"} ${
                      picked() ? (c.tile ? "glim-active glim-give-coin--own" : "glim-active") : c.tile ? "glim-brand-tile" : ""
                    }`}
                  >
                    <Show when={showMark()}><CoinMark coin={c} renderMark={props.renderMark} /></Show>
                    <Show when={showTicker()}>
                      <span class="glim-give-ticker">{c.symbol}</span>
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>
        </div>

        <div class="glim-modal-foot">
          <Button label={props.text.closeLabel} labelKey="common.close" glyph={<IconClose />} tone="neutral" onClick={() => props.onClose()} />
        </div>
      </div>
    </div>
  );
}
