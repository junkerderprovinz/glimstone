// A made-up app for the relay demos. ParleyPort and this instance stand
// connected and the own relay does not answer, so the demo shows every state.
// ParleyPort reports a day against its limit, the other two their traffic alone.
import { relayCardTextEn, type RelayForm, type RelayRoute, type RelayUsage } from "@glimstone/core";

export const RELAY_TEXT = relayCardTextEn;

export const RELAY_APP = "Bravo";

export const RELAY_ADDRESS = "relay.example.org:8760";

// How long the demo's check takes, long enough to see it run.
export const RELAY_CHECK_MS = 1200;

// Bravo's logo, a mark of its own colours as an app would hand in its file.
const BRAVO_MARK =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect x="4" y="4" width="48" height="48" rx="14" fill="#0f766e"/><path d="M19 37V19h10a5 5 0 0 1 0 10h-10m10 0h2a4 4 0 0 1 0 8H19" fill="none" stroke="#f0fdfa" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const RELAY_MARK = `data:image/svg+xml,${encodeURIComponent(BRAVO_MARK)}`;

const USAGE: Record<RelayForm, RelayUsage> = {
  project: { used: 340_000_000, daily: 2_000_000_000 },
  own: { used: 1_200_000_000 },
  instance: { used: 860_000_000 },
};

export const relayUsage = (form: RelayForm) => USAGE[form];

export const relayConnected = (form: RelayForm) => form !== "own";
// How the members reached on each way send their files. Nobody is reached through the own relay.
export const relayRoutesFor = (form: RelayForm): RelayRoute[] => (form === "project" ? ["lan", "relay"] : form === "instance" ? ["yggdrasil"] : []);
