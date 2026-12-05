import type { CryptoCoin } from "@glimstone/core";

// Made-up addresses in each chain's shape, for the demos only.
export const CRYPTO_COINS: CryptoCoin[] = [
  {
    id: "btc",
    symbol: "BTC",
    name: "Bitcoin",
    tile: { color: "#f7931a", ink: "#1a1a1a" },
    networks: [
      { id: "btc-bitcoin", name: "Bitcoin", address: "bc1qexample7v9wq3k2m8xn4h5r6t0yz2a3s4d5f6g7" },
      { id: "btc-lightning", name: "Lightning", address: "donate@example.org" },
    ],
  },
  {
    id: "eth",
    symbol: "ETH",
    name: "Ether",
    tile: { color: "#627eea", ink: "#ffffff" },
    networks: [{ id: "eth-ethereum", name: "Ethereum", address: "0x1111222233334444555566667777888899990000" }],
  },
  {
    id: "usdt",
    symbol: "USDT",
    name: "Tether",
    tile: { color: "#26a17b", ink: "#ffffff" },
    networks: [
      { id: "usdt-ethereum", name: "Ethereum", address: "0x1111222233334444555566667777888899990000" },
      { id: "usdt-tron", name: "Tron", address: "TExampleAddr1234567890abcdefghijkLM" },
    ],
  },
  {
    id: "xrp",
    symbol: "XRP",
    name: "XRP",
    tile: { color: "#23292f", ink: "#ffffff" },
    networks: [{ id: "xrp-ledger", name: "XRP Ledger", address: "rExampleAddress1234567890abcdefgh", note: "No destination tag needed." }],
  },
  {
    id: "sol",
    symbol: "SOL",
    name: "Solana",
    tile: { color: "#9945ff", ink: "#ffffff" },
    networks: [{ id: "sol-solana", name: "Solana", address: "ExampLeSoLanaAddr3ss1234567890abcdefghijkl" }],
  },
  {
    id: "ltc",
    symbol: "LTC",
    name: "Litecoin",
    tile: { color: "#345d9d", ink: "#ffffff" },
    networks: [{ id: "ltc-litecoin", name: "Litecoin", address: "ltc1qexample0a1b2c3d4e5f6g7h8j9k0l1m2n3p4q" }],
  },
  {
    id: "usdc",
    symbol: "USDC",
    name: "USD Coin",
    tile: { color: "#2775ca", ink: "#ffffff" },
    networks: [
      { id: "usdc-ethereum", name: "Ethereum", address: "0x1111222233334444555566667777888899990000" },
      { id: "usdc-solana", name: "Solana", address: "ExampLeSoLanaAddr3ss1234567890abcdefghijkl" },
    ],
  },
  {
    id: "xmr",
    symbol: "XMR",
    name: "Monero",
    tile: { color: "#ff6600", ink: "#1a1a1a" },
    networks: [{ id: "xmr-monero", name: "Monero", address: "4ExampleMoneroAddress1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456" }],
  },
];

export const CRYPTO_TEXT = {
  title: "Give in crypto",
  appeal: "Toss a coin to your knight: it covers part of the costs and keeps the project alive.",
  intro: "Pick a currency and a network, then scan the code or copy the address.",
  networks: "Networks",
  copyLabel: "Copy address",
  closeLabel: "Close",
};

// A transform makes the frame the containing block of the window's fixed
// backdrop, so the window opens inside the demo rather than over the page.
export const CRYPTO_FRAME = "position: relative; transform: translateZ(0); height: 52rem; width: min(100%, 34rem); overflow: hidden; border-radius: 12px";
