// A made-up app for the relay demos. Every route but the project's stands
// unreachable, so the demo shows what to check. The project relay reports a day
// that is two fifths used, and the own relay one started with a daily limit.
import { relayCardTextEn, type RelayForm, type RelayUsage } from "@glimstone/core";

export const RELAY_TEXT = relayCardTextEn;

export const RELAY_APP = "Bravo";

export const RELAY_HOST = "relay.example.org";

export const RELAY_RUN = "docker run -d --name relay -p 8443:8443 example/relay";

const USAGE: Partial<Record<RelayForm, RelayUsage>> = {
  project: { used: 800_000_000, daily: 2_000_000_000 },
  own: { used: 240_000_000, daily: 300_000_000 },
};

export const relayUsage = (form: RelayForm) => USAGE[form];

export const relayConnected = (form: RelayForm) => form === "project";
