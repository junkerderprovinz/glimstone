<script setup lang="ts">
import { computed, shallowRef, type StyleValue } from "vue";
import { coinTile, hueVars, qrCode, type CryptoCoin, type CryptoNetwork, type TileMark } from "@glimstone/core";
import { CRYPTO_MARKS } from "@glimstone/core/cryptoMarks";
import BrandMark from "./BrandMark.vue";
import Button from "./Button.vue";
import { IconClose } from "./glyphs";
import WindowLead from "./WindowLead.vue";
import { useLabelMode } from "./engines";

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
// a QR code and a coin's mark from the core's set by itself; the `qr` and
// `mark` slots let an app draw its own instead. `card` is exposed for the
// Escape handling and focus trap.
const props = defineProps<{
  /** The coins on offer. See the rule at the top of this file. */
  coins: CryptoCoin[];
  /** What is shown right now. The app owns this, so it can remember it. */
  coin: CryptoCoin;
  network: CryptoNetwork;
  text: {
    title: string;
    /** The app's appeal, the same in every giving window. */
    appeal: string;
    /** One sentence saying what to do: pick a currency and a network, then scan or copy. */
    intro: string;
    /** The label over the chain row ("Networks"). */
    networks: string;
    copyLabel: string;
    closeLabel: string;
  };
}>();
const emit = defineEmits<{
  /** Picking a coin lands on that coin's first network rather than keeping the
   *  previous chain, which the donor never checked against the new coin. */
  pick: [coin: CryptoCoin, network: CryptoNetwork];
  /** Copy the address and say so in a toast, in the app's own words. */
  copy: [coin: CryptoCoin, network: CryptoNetwork];
  close: [];
}>();
defineSlots<{
  /** Draws the address in place of the window's own QR code. */
  qr?(props: { value: string }): unknown;
  /** Draws a coin's mark in place of the core's. */
  mark?(props: { coin: CryptoCoin }): unknown;
}>();

// `reactive` shows both mark and ticker here: somebody searching a grid of
// coins should not have to hover every tile to find USDT.
const mode = useLabelMode("buttons");
const showMark = computed(() => mode.value !== "text");
const showTicker = computed(() => mode.value !== "glyph");
const card = shallowRef<HTMLDivElement | null>(null);
defineExpose({ card });

const MARKS: Record<string, TileMark | undefined> = CRYPTO_MARKS;
const code = computed(() => qrCode(props.network.address));
const coinIndex = computed(() => props.coins.findIndex((c) => c.id === props.coin.id));
const tile = computed(() => coinTile(props.coins, props.coin));

// A coin's rainbow position and its own colour, which its tile and its chosen chain both wear.
function coinStyle(own: CryptoCoin["tile"], i: number): StyleValue {
  return { ...hueVars(i), ...(own ? { "--tile": own.color, "--tile-ink": own.ink } : {}) };
}
function coinClass(c: CryptoCoin) {
  const picked = c.id === props.coin.id;
  const state = picked ? (c.tile ? "glim-active glim-give-coin--own" : "glim-active") : c.tile ? "glim-brand-tile" : "";
  return `glim-give-coin ${showTicker.value ? "glim-hue glim-hue-icon" : "glim-hue"} ${state}`;
}
function networkClass(n: CryptoNetwork) {
  if (n.id !== props.network.id) return "glim-give-network glim-hue";
  return tile.value ? "glim-give-network glim-hue glim-active glim-give-network--own" : "glim-give-network glim-hue glim-active";
}
</script>

<template>
  <div class="glim-modal-backdrop" @click.self="emit('close')">
    <div
      ref="card"
      data-glim="CryptoDonateDialog"
      :data-glim-title="text.title"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cryptodonate-title"
      class="glim-modal-card glim-window glim-window--picture"
    >
      <WindowLead id="cryptodonate-title" named :title="text.title" :sub="text.appeal" :hint="text.intro">
        <template #picture>
          <span class="glim-window-logo" :style="tile && { '--tile': tile.color, '--tile-ink': tile.ink }">
            <slot name="mark" :coin="coin">
              <BrandMark v-if="MARKS[coin.id]" :svg="MARKS[coin.id]!.svg" :hover="MARKS[coin.id]!.hover" />
            </slot>
          </span>
        </template>
      </WindowLead>
      <div class="glim-give-body glim-give-body--scroll">
        <div class="glim-give-well">
          <slot name="qr" :value="network.address">
            <!-- A camera reads dark modules on a light ground, so these two colours stay put in every theme. -->
            <svg class="glim-give-qr" aria-hidden="true" :viewBox="`-4 -4 ${code.size + 8} ${code.size + 8}`" shape-rendering="crispEdges">
              <rect :x="-4" :y="-4" :width="code.size + 8" :height="code.size + 8" fill="#ffffff" />
              <path :d="code.path" fill="#161616" />
            </svg>
          </slot>
          <!-- Never shortened, since an address is checked by eye before
               sending. `dir="ltr"` keeps it left-to-right in a right-to-left
               interface. -->
          <p dir="ltr" class="glim-give-address">{{ network.address }}</p>
          <!-- The chain row sits directly under the address it changes, and
               shows even for a coin with one chain because it also says which
               network the address belongs to. Chain names stay words in every
               label mode. The chosen chain wears its coin's colour, or its
               coin's rainbow position, since another hue would name another
               coin. -->
          <div class="glim-give-networks" role="listbox" :aria-label="text.networks">
            <button
              v-for="n in coin.networks"
              :key="n.id"
              type="button"
              role="option"
              :aria-selected="n.id === network.id"
              :style="coinStyle(tile, coinIndex)"
              :class="networkClass(n)"
              @click="emit('pick', coin, n)"
            >
              {{ n.name }}
            </button>
          </div>
          <p v-if="network.note" class="glim-give-note">{{ network.note }}</p>
          <!-- Takes the coin's rainbow position, so in rainbow mode it matches
               the tile the address came from. -->
          <Button
            :label="text.copyLabel"
            label-key="common.copy"
            tone="accent"
            :hue-index="coinIndex"
            @click="emit('copy', coin, network)"
          />
        </div>

        <!-- `.glim-hue-icon` lights the mark in the coin's hue when the tile is
             reached while the ticker is shown, and is dropped in glyph mode, where
             only the fill of an icon-only tile carries colour. -->
        <div class="glim-give-coins" role="listbox" :aria-label="text.title">
          <button
            v-for="(c, i) in coins"
            :key="c.id"
            type="button"
            role="option"
            :aria-selected="c.id === coin.id"
            :aria-label="`${c.symbol}, ${c.name}`"
            :title="c.name"
            :style="coinStyle(c.tile, i)"
            :class="coinClass(c)"
            @click="emit('pick', c, c.networks[0]!)"
          >
            <slot v-if="showMark" name="mark" :coin="c">
              <BrandMark v-if="MARKS[c.id]" :svg="MARKS[c.id]!.svg" :hover="MARKS[c.id]!.hover" />
            </slot>
            <span v-if="showTicker" class="glim-give-ticker">{{ c.symbol }}</span>
          </button>
        </div>
      </div>

      <div class="glim-modal-foot">
        <Button :label="text.closeLabel" label-key="common.close" :glyph="IconClose" tone="neutral" @click="emit('close')" />
      </div>
    </div>
  </div>
</template>
