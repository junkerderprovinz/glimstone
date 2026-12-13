// The settings card "Relay" ("The relay card" in the design language): which
// relay carries a group of paired instances between networks, what each route
// needs, today's use of the project relay and what to check when it cannot be
// reached. The app keeps the setting and passes values in, so the card names
// no route of the app's and works for every app built on the ParleyPort kit.

import { fill } from "./fortressText.ts";
import { PARLEYPORT_SVG } from "./relayMarks.ts";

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
  /** The tag under ParleyPort in the picture of the own route. */
  selfHosted: string;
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
  kind: "route" | "limits" | "usage" | "need" | "cert" | "e2e" | "sees" | "hidden";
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

/**
 * The facts beside the picture, in the order the card shows them. Only the
 * project relay has fixed limits, today's use shows for any relay that reports
 * a daily limit, and every relay ends on what it sees and what it does not.
 */
export function relayFacts(input: RelayCardInput, text: RelayCardText, lang: string): RelayFact[] {
  const { form } = input;
  const facts: RelayFact[] = [{ kind: "route", text: fill(text[SENTENCE[form]], { host: input.projectHost, app: input.app }) }];
  if (form === "project") facts.push({ kind: "limits", text: text.projectLimits });
  if (form !== "off" && input.usage && input.usage.daily > 0) facts.push({ kind: "usage", text: relayUsageLine(input.usage, text, lang) });
  facts.push({ kind: "need", lead: text.needLabel, text: text[NEED[form]] });
  if (form === "instance") facts.push({ kind: "cert", text: text.instanceCert, tip: text.instanceCertTip });
  if (form !== "off") {
    facts.push({ kind: "e2e", text: text.e2e, tip: text.e2eTip });
    facts.push({ kind: "sees", lead: text.seesLabel, text: text.sees });
    facts.push({ kind: "hidden", lead: text.notSeesLabel, text: text.notSees });
  }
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

const GLYPH = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const EYE = '<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2.1"/>';
const FACT_GLYPHS: Record<RelayFact["kind"], string> = {
  route: '<path d="M2.8 5.6h9.6M10 3.2l2.4 2.4L10 8M13.2 10.4H3.6M6 8l-2.4 2.4L6 12.8"/>',
  limits: '<path d="M2.2 11.8a5.8 5.8 0 1 1 11.6 0"/><path d="M8 11.8l2.7-3.4"/><circle cx="8" cy="11.8" r="1" fill="currentColor" stroke="none"/>',
  usage: "",
  need: '<path d="M5 2.5h6M5 2.5a1 1 0 0 0-1 1V14h8V3.5a1 1 0 0 0-1-1"/><path d="M6.2 7.3l1.3 1.3 2.4-2.6M6.2 11h3.6"/>',
  cert: '<path d="M8 1.6 13.2 3.7v4c0 3.1-2.2 5.4-5.2 6.7-3-1.3-5.2-3.6-5.2-6.7v-4z"/><path d="M5.8 8.1 7.4 9.7 10.4 6.4"/>',
  e2e: '<rect x="3" y="7" width="10" height="7" rx="1.6" fill="currentColor" stroke="none"/><path d="M5.2 7V5.1a2.8 2.8 0 0 1 5.6 0V7"/>',
  sees: EYE,
  hidden: `${EYE}<path d="M2.6 2.6l10.8 10.8"/>`,
};

/** The glyph at the start of a fact line. Today's use has none, since it reads as a footnote to the line above it. */
export function relayFactGlyph(kind: RelayFact["kind"]): string {
  const paths = FACT_GLYPHS[kind];
  return paths && `${GLYPH}${paths}</svg>`;
}

const PIC: Record<RelayForm, keyof RelayCardText> = { project: "picRelay", own: "picRelay", instance: "picInstance", off: "picOff" };

const at = (x: number, y: number, inner: string, cls?: string) => `<g transform="translate(${x} ${y})"${cls ? ` class="${cls}"` : ""}>${inner}</g>`;

// A message with the small lock of what is sealed end to end.
const LETTER =
  '<rect class="glim-relay-seal" x="-11" y="-8" width="22" height="16" rx="3"/>' +
  '<path class="glim-relay-seal-shade" d="M11 -5V5A3 3 0 0 1 8 8H-8z"/>' +
  '<path class="glim-relay-cut-line" d="M-8.4 -5.2 0 1 8.4 -5.2" stroke-linejoin="round"/>' +
  '<g transform="translate(9 6)"><circle class="glim-relay-ground" r="5.4"/><rect class="glim-relay-seal" x="-2.5" y="-.8" width="5" height="4" rx="1"/><path class="glim-relay-shackle" d="M-1.6 -.8v-1.2a1.6 1.6 0 0 1 3.2 0v1.2"/></g>';

const travel = (path: string, leg: "arc" | "in" | "out", back = false) =>
  `<g class="glim-relay-letter glim-relay-letter--${leg}${back ? " glim-relay-letter--back" : ""}" style="offset-path: path('${path}')"><g class="glim-relay-letter-size">${LETTER}</g></g>`;

const parked = (x: number, y: number) => at(x, y, LETTER, "glim-relay-parked");

// An instance stands on a flat plinth set a little to the right, as the house pictures do.
const plinth = (cx: number, half: number) => `<rect class="glim-relay-plinth" x="${cx - half + 3}" y="96" width="${half * 2}" height="6" rx="3"/>`;

const area = (x: number, label: string) =>
  `<rect class="glim-relay-area" x="${x}" y="20" width="104" height="98" rx="18"/><polygon class="glim-relay-area-lit" points="${x},20 ${x + 104},20 ${x},118"/><text class="glim-relay-caption" x="${x + 52}" y="138" font-size="12" text-anchor="middle">${esc(label)}</text>`;

// Wide enough for the label at the picture's 9.5 units, so a long translation keeps its ground.
const pill = (x: number, y: number, label: string) => {
  const width = Math.max(44, Math.round(label.length * 5.8 + 16));
  return at(x, y, `<rect class="glim-relay-pill" x="${-width / 2}" y="-9" width="${width}" height="18" rx="6"/><text class="glim-relay-pill-text" y="3.5" font-size="9.5" text-anchor="middle">${esc(label)}</text>`);
};

// An instance by its top left corner: the app's mark where it hands one in, the accent node where not.
const instance = (x: number, y: number, side: "here" | "there", mark?: string, faded = false) => {
  const drawn = mark ? `<image href="${esc(mark)}" x="${x - 4}" y="${y - 6}" width="64" height="64"/>` : `<circle class="glim-relay-node" cx="${x + 28}" cy="${y + 26}" r="22"/>`;
  return `<g data-relay-node="${side}"${faded ? ' opacity="0.45"' : ""}>${plinth(x + 28, 22)}${drawn}</g>`;
};

const PARLEYPORT = PARLEYPORT_SVG.replace(/^<svg xmlns="[^"]*"/, '<svg x="150" y="40" width="60" height="58"');

// The way drawn twice: a soft track for its whole length and the moving dashes on it.
const way = (d: string, cls = "glim-relay-path") => `<path class="glim-relay-track" d="${d}"/><path class="${cls}" d="${d}"/>`;

// A piece of the picture at its depth, the networks at the back and the letters nearest.
const part = (name: string, layer: number, inner: string) => `<g data-part="${name}"${layer ? ` class="glim-art-l${layer}"` : ""}>${inner}</g>`;

/**
 * The picture beside the facts: two networks, an instance in each, and how a
 * message gets across. A relay passes sealed letters on, an instance that is
 * the relay takes them itself, and without one they stop at the cross. It
 * draws with the theme's tokens through its classes, takes the hue of the card
 * it sits in, comes together from its depths like every picture and moves only
 * where the motion engine lets it. `mark` is the app's own logo as a URL or
 * data URI.
 */
export function relayRouteSvg(form: RelayForm, text: RelayCardText, app = "", mark?: string): string {
  const areas = part("networks", 0, area(8, text.yourNetwork) + area(248, text.otherNetwork));
  let body: string;
  if (form === "instance") {
    body =
      areas +
      part("way", 1, way("M90 70 Q180 46 270 70") + at(60, 70, '<circle class="glim-relay-ring glim-relay-home" r="34"/>')) +
      part("here", 3, `<g class="glim-relay-hop glim-relay-home">${instance(32, 42, "here", mark)}</g>` + pill(60, 114, text.relay)) +
      part("there", 2, instance(272, 42, "there", mark)) +
      part("letters", 4, travel("M90 70 Q180 46 270 70", "arc") + travel("M270 70 Q180 46 90 70", "arc", true) + parked(180, 58));
  } else if (form === "off") {
    body =
      areas +
      part(
        "way",
        1,
        way("M92 70 H268", "glim-relay-path glim-relay-path--blocked") +
          '<path class="glim-relay-cross" data-relay-node="cross" d="M175 64l10 12M185 64l-10 12"/>',
      ) +
      part("here", 2, instance(32, 42, "here", mark)) +
      part("there", 2, instance(272, 42, "there", mark, true)) +
      part("letters", 4, at(158, 70, `<g class="glim-relay-refused">${LETTER}</g>`) + at(180, 70, '<circle class="glim-relay-refusal" r="6"/>'));
  } else {
    body =
      areas +
      part("way", 1, way("M96 70 Q122 59 146 70 M214 70 Q238 81 264 70")) +
      part("here", 2, instance(32, 42, "here", mark)) +
      part("there", 2, instance(272, 42, "there", mark)) +
      part(
        "relay",
        3,
        `<g class="glim-relay-hop" data-relay-node="relay">${plinth(180, 20)}${PARLEYPORT}</g>` +
          '<text class="glim-relay-name" x="180" y="138" font-size="12" text-anchor="middle">ParleyPort</text>' +
          (form === "own" ? pill(180, 155, text.selfHosted) : ""),
      ) +
      part(
        "letters",
        4,
        travel("M90 70 Q120 58 150 70 L180 70", "in") +
          travel("M180 70 L210 70 Q240 82 270 70", "out") +
          travel("M270 70 Q240 82 210 70 L180 70", "in", true) +
          travel("M180 70 L150 70 Q120 58 90 70", "out", true) +
          parked(129, 65) +
          parked(231, 75),
      );
  }
  const label = esc(fill(text[PIC[form]], { app }));
  return `<svg class="glim-relay-picture glim-art glim-art-scene" viewBox="0 0 360 166" role="img" aria-label="${label}">${body}</svg>`;
}
