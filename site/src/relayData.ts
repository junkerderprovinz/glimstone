// A made-up app for the relay demos. Every route but the project's stands
// unreachable, so the demo shows what to check, and the project relay reports
// a day that is two fifths used.
import { relayCardTextEn, type RelayForm, type RelayUsage } from "@glimstone/core";

export const RELAY_TEXT = relayCardTextEn;

export const RELAY_APP = "Bravo";

export const RELAY_HOST = "relay.example.org";

export const RELAY_RUN = "docker run -d --name relay -p 8443:8443 example/relay";

export const RELAY_USAGE: RelayUsage = { used: 800_000_000, daily: 2_000_000_000 };

export const relayConnected = (form: RelayForm) => form === "project";
