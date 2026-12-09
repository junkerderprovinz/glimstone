// A made-up app for the relay demos. Every route but the project's stands
// unreachable, so the demo shows what to check. The project relay reports a day
// that is two fifths used, and the own relay one started with a daily limit.
import { relayCardTextEn, type RelayForm, type RelayUsage } from "@glimstone/core";

export const RELAY_TEXT = relayCardTextEn;

export const RELAY_APP = "Bravo";

export const RELAY_HOST = "relay.example.org";

export const RELAY_RUN = "docker run -d --name relay -p 8443:8443 example/relay";

// Bravo's logo, a mark of its own colours as an app would hand in its file.
const BRAVO_MARK =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect x="4" y="4" width="48" height="48" rx="14" fill="#0f766e"/><path d="M19 37V19h10a5 5 0 0 1 0 10h-10m10 0h2a4 4 0 0 1 0 8H19" fill="none" stroke="#f0fdfa" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const RELAY_MARK = `data:image/svg+xml,${encodeURIComponent(BRAVO_MARK)}`;

const USAGE: Partial<Record<RelayForm, RelayUsage>> = {
  project: { used: 800_000_000, daily: 2_000_000_000 },
  own: { used: 240_000_000, daily: 300_000_000 },
};

export const relayUsage = (form: RelayForm) => USAGE[form];

export const relayConnected = (form: RelayForm) => form === "project";
