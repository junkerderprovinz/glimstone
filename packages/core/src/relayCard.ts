// The settings card "Relay" ("The relay card" in the design language): which
// relay carries a group of paired instances between networks, what each route
// needs, today's use of the project relay and what to check when it cannot be
// reached. The app keeps the setting and passes values in, so the card names
// no route of the app's and works for every app built on the ParleyPort kit.

import { fill } from "./fortressText.ts";

/** The routes in the order the picker shows them. */
export const RELAY_FORMS = ["project", "own", "instance", "off"] as const;

/** The project's relay, one of the owner's own, an instance of the group that serves one, or none. */
export type RelayForm = (typeof RELAY_FORMS)[number];

/** The mode the kit stores: an instance that serves the relay is an own relay. */
export type RelayMode = "project" | "own" | "off";

/** What the relay carried for the group today against what it carries a day, as the kit's usage frame reports it. */
export interface RelayUsage {
  used: number;
  daily: number;
}

export interface RelayCardText {
  title: string;
  hint: string;
  project: string;
  own: string;
  /** The route of an instance that serves the relay, with `{app}`. */
  instance: string;
  off: string;
  /** With `{host}`. */
  projectSentence: string;
  projectLimits: string;
  ownSentence: string;
  instanceSentence: string;
  offSentence: string;
  needLabel: string;
  projectNeed: string;
  ownNeed: string;
  instanceNeed: string;
  offNeed: string;
  address: string;
  plaintextWarning: string;
  serve: string;
  serveHint: string;
  /** With `{count}`. */
  serveClients: string;
  instanceCert: string;
  instanceCertTip: string;
  e2e: string;
  e2eTip: string;
  connected: string;
  notConnected: string;
  noGroup: string;
  /** With `{used}` and `{daily}`. */
  usedToday: string;
  seesTitle: string;
  seesLabel: string;
  sees: string;
  notSeesLabel: string;
  notSees: string;
  close: string;
  checkTitle: string;
  checkLead: string;
  /** With `{host}`. */
  checkProject: string;
  checkOwn: string;
  checkFilter: string;
  checkAgain: string;
  yourNetwork: string;
  otherNetwork: string;
  relay: string;
  picRelay: string;
  /** With `{app}`. */
  picInstance: string;
  picOff: string;
  /** Above the command that starts an own relay. */
  runOwn: string;
  copy: string;
  copied: string;
}

export interface RelayCardInput {
  form: RelayForm;
  /** The app's name, for the instance route. */
  app: string;
  /** The host of the project's relay, such as relay.example.org. */
  projectHost: string;
  /** Today's use, when the relay reports a daily limit. */
  usage?: RelayUsage;
}

export interface RelayFact {
  kind: "route" | "limits" | "usage" | "need" | "cert" | "e2e";
  text: string;
  /** The bold words before the text, such as "You need:". */
  lead?: string;
  /** The info bubble after the text. */
  tip?: string;
}

const SENTENCE: Record<RelayForm, keyof RelayCardText> = {
  project: "projectSentence",
  own: "ownSentence",
  instance: "instanceSentence",
  off: "offSentence",
};

const NEED: Record<RelayForm, keyof RelayCardText> = {
  project: "projectNeed",
  own: "ownNeed",
  instance: "instanceNeed",
  off: "offNeed",
};

// The relay's limits are set in steps of 1000, so 2 GB reads as 2 and not 1.9.
const STEP = 1000;
const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

function unitOf(n: number): number {
  let unit = 0;
  while (unit < UNITS.length - 1 && n >= STEP ** (unit + 1)) unit++;
  return unit;
}

function size(n: number, unit: number, lang: string): string {
  const value = n / STEP ** unit;
  const shown = new Intl.NumberFormat(lang, { maximumFractionDigits: value < 10 ? 1 : 0 }).format(value);
  return `${shown} ${UNITS[unit]}`;
}

/** The line on the day's allowance, such as "Today 0.8 GB of 2 GB", in the limit's unit unless the use would round to nothing there. */
export function relayUsageLine(usage: RelayUsage, text: RelayCardText, lang: string): string {
  const unit = unitOf(usage.daily);
  const usedUnit = usage.used === 0 || usage.used >= STEP ** unit / 10 ? unit : unitOf(usage.used);
  return fill(text.usedToday, { used: size(usage.used, usedUnit, lang), daily: size(usage.daily, unit, lang) });
}

/** The facts beside the picture, in the order the card shows them. Only the project relay has fixed limits, and today's use shows for any relay that reports a daily limit. */
export function relayFacts(input: RelayCardInput, text: RelayCardText, lang: string): RelayFact[] {
  const { form } = input;
  const facts: RelayFact[] = [{ kind: "route", text: fill(text[SENTENCE[form]], { host: input.projectHost, app: input.app }) }];
  if (form === "project") facts.push({ kind: "limits", text: text.projectLimits });
  if (form !== "off" && input.usage && input.usage.daily > 0) facts.push({ kind: "usage", text: relayUsageLine(input.usage, text, lang) });
  facts.push({ kind: "need", lead: text.needLabel, text: text[NEED[form]] });
  if (form === "instance") facts.push({ kind: "cert", text: text.instanceCert, tip: text.instanceCertTip });
  if (form !== "off") facts.push({ kind: "e2e", text: text.e2e, tip: text.e2eTip });
  return facts;
}

/** The badge beside the picker. The relay key comes from the group's words, so without a group nothing is dialled. */
export function relayState(s: { form: RelayForm; grouped: boolean; connected: boolean }, text: RelayCardText): { tone: "neutral" | "ok" | "warn"; word: string } {
  if (s.form === "off") return { tone: "neutral", word: text.off };
  if (!s.grouped) return { tone: "neutral", word: text.noGroup };
  return s.connected ? { tone: "ok", word: text.connected } : { tone: "warn", word: text.notConnected };
}

/** What to check once the instance is paired and its relay cannot be reached, or null while there is nothing to check. */
export function relayCheck(
  s: { form: RelayForm; paired: boolean; connected: boolean; projectHost: string },
  text: RelayCardText,
): { title: string; lead: string; items: string[]; again: string } | null {
  if (!s.paired || s.connected || s.form === "off") return null;
  const first = s.form === "project" ? fill(text.checkProject, { host: s.projectHost }) : text.checkOwn;
  return { title: text.checkTitle, lead: text.checkLead, items: [first, text.checkFilter], again: text.checkAgain };
}

// An own relay without TLS still works on a LAN, but its relay key then
// travels in the clear, so the card says so.
export function relayPlaintext(address: string): boolean {
  return /^(ws|http):\/\//i.test(address.trim());
}

/** What the address field shows before anything is typed. */
export function relayAddressExample(form: RelayForm, app: string): string {
  if (form === "own") return "wss://relay.example.org";
  if (form === "instance") return `https://${app.toLowerCase().replace(/[^a-z0-9]+/g, "")}.example.org${RELAY_SERVE_PATH}`;
  return "";
}

export function relayHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** Where an instance answers the others that use it as their relay. */
export const RELAY_SERVE_PATH = "/relay/connect";

function atServePath(url: string): boolean {
  try {
    return new URL(url.trim()).pathname.replace(/\/+$/, "") === RELAY_SERVE_PATH;
  } catch {
    return false;
  }
}

/** The route of a stored setting: an instance serving the relay, or an address at the path one serves it under, is the instance route. */
export function relayFormOf(config: { mode: RelayMode; relayUrl: string; serve: boolean }): RelayForm {
  if (config.mode !== "own") return config.mode;
  return config.serve || atServePath(config.relayUrl) ? "instance" : "own";
}

export function relayModeOf(form: RelayForm): RelayMode {
  return form === "instance" ? "own" : form;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const PIC: Record<RelayForm, keyof RelayCardText> = { project: "picRelay", own: "picRelay", instance: "picInstance", off: "picOff" };

/**
 * The picture beside the facts: two networks, an instance in each, and how a
 * message gets across. It draws with the theme's tokens through its classes
 * and takes the hue of the card it sits in.
 */
export function relayRouteSvg(form: RelayForm, text: RelayCardText, app = ""): string {
  const node = (x: number, kind: string) => `<circle class="glim-relay-node" data-relay-node="${kind}" cx="${x}" cy="62" r="16"/>`;
  const area = (x: number, label: string) =>
    `<rect class="glim-relay-area" x="${x}" y="22" width="96" height="80" rx="16"/><text class="glim-relay-caption" x="${x + 48}" y="122" text-anchor="middle">${esc(label)}</text>`;
  let middle: string;
  if (form === "off") {
    middle = `<path class="glim-relay-path glim-relay-path--blocked" d="M76 62H244"/><path class="glim-relay-cross" data-relay-node="cross" d="M152 54l16 16M168 54l-16 16"/>`;
  } else if (form === "instance") {
    middle = `<path class="glim-relay-path" d="M76 62Q160 36 244 62"/><circle class="glim-relay-ring" cx="60" cy="62" r="24"/><text class="glim-relay-tag" x="60" y="14" text-anchor="middle">${esc(text.relay)}</text>`;
  } else {
    middle = `<path class="glim-relay-path" d="M76 62Q160 4 244 62"/><circle class="glim-relay-node glim-relay-node--relay" data-relay-node="relay" cx="160" cy="34" r="14"/><text class="glim-relay-tag" x="160" y="14" text-anchor="middle">${esc(text.relay)}</text>`;
  }
  const label = esc(fill(text[PIC[form]], { app }));
  return `<svg class="glim-relay-picture" viewBox="0 0 320 132" role="img" aria-label="${label}">${area(12, text.yourNetwork)}${area(212, text.otherNetwork)}${middle}${node(60, "here")}${node(260, "there")}</svg>`;
}
