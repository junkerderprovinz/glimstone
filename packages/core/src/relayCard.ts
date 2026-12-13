// The settings card "Relay" ("The relay card" in the design language): which
// relay carries a group of paired instances between networks, what each route
// needs, today's use and what to check when it cannot be reached. The app keeps
// the setting and passes values in, so the card names no route of the app's
// and works for every app built on the ParleyPort kit.

import { fill } from "./fortressText.ts";
import { PARLEYPORT_SVG } from "./relayMarks.ts";

/** The routes in the order the picker shows them. */
export const RELAY_FORMS = ["project", "own", "instance"] as const;

/** The project's relay, one of the owner's own, or this instance serving the relay for its group. */
export type RelayForm = (typeof RELAY_FORMS)[number];

/** The relay this instance dials itself. An instance that serves the relay dials the project relay as well, where the others still find it. */
export type RelayMode = "project" | "own";

/** What the relay carried for the group today against what it carries a day, as the kit's usage frame reports it. A `daily` of 0 is a relay without a limit. */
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
  /** With `{host}`. */
  projectSentence: string;
  projectLimits: string;
  ownSentence: string;
  instanceSentence: string;
  needLabel: string;
  ownNeed: string;
  instanceNeed: string;
  /** The address field on the own route. */
  address: string;
  /** The address field on the instance route, where this instance tells the others where to reach it. */
  serveAddress: string;
  plaintextWarning: string;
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
  /** Today's use on a relay without a limit, with `{used}`. */
  usedTodayOpen: string;
  seesTitle: string;
  /** The first line of the window on what the relay sees: what the relay is. */
  seesLead: string;
  seesLabel: string;
  sees: string;
  notSeesLabel: string;
  notSees: string;
  close: string;
  /** The button and the window with the steps that set up an own relay or this instance as the relay. */
  setupTitle: string;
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
  /** The name under the own relay in the picture of the own route. */
  yourRelay: string;
  picRelay: string;
  /** With `{app}`. */
  picInstance: string;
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
  /** Today's use, when the relay reports it. */
  usage?: RelayUsage;
  /** This instance serves the relay, on the instance route. */
  serving?: boolean;
  /** The instances connected to the relay this instance serves. */
  serveClients?: number;
}

export interface RelayFact {
  kind: "route" | "need" | "cert" | "e2e";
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

/** The line on the day's use, such as "Today 0.8 GB of 2 GB", in the limit's unit unless the use would round to nothing there. */
export function relayUsageLine(usage: RelayUsage, text: RelayCardText, lang: string): string {
  if (usage.daily <= 0) return fill(text.usedTodayOpen, { used: size(usage.used, unitOf(usage.used), lang) });
  const unit = unitOf(usage.daily);
  const usedUnit = usage.used === 0 || usage.used >= STEP ** unit / 10 ? unit : unitOf(usage.used);
  return fill(text.usedToday, { used: size(usage.used, usedUnit, lang), daily: size(usage.daily, unit, lang) });
}

/**
 * The facts beside the picture: the route and that the relay reads none of
 * it. What a route of the owner's needs is in its setup, see relaySetup, and
 * today's use stands beside the picker, see relayReadout.
 */
export function relayFacts(input: RelayCardInput, text: RelayCardText): RelayFact[] {
  return [
    { kind: "route", text: fill(text[SENTENCE[input.form]], { host: input.projectHost, app: input.app }) },
    { kind: "e2e", text: text.e2e, tip: text.e2eTip },
  ];
}

/** The steps of the setup window, or null for the project relay, which needs none. */
export function relaySetup(input: RelayCardInput, text: RelayCardText): RelayFact[] | null {
  if (input.form === "own") return [{ kind: "need", lead: text.needLabel, text: text.ownNeed }];
  if (input.form === "instance") {
    return [
      { kind: "need", lead: text.needLabel, text: text.instanceNeed },
      { kind: "cert", text: text.instanceCert, tip: text.instanceCertTip },
    ];
  }
  return null;
}

/** What stands beside the picker. */
export type RelayReadout =
  | { kind: "meter"; value: number; text: string; tip?: string }
  | { kind: "used"; text: string }
  | { kind: "clients"; text: string };

/** A meter against a daily limit, the use of a relay without one, or who is connected to the relay this instance serves. Nothing while the use is unknown. */
export function relayReadout(input: RelayCardInput, text: RelayCardText, lang: string): RelayReadout | null {
  if (input.form === "instance" && input.serving) return { kind: "clients", text: fill(text.serveClients, { count: input.serveClients ?? 0 }) };
  const { usage } = input;
  if (!usage) return null;
  const line = relayUsageLine(usage, text, lang);
  if (usage.daily <= 0) return { kind: "used", text: line };
  const meter = { kind: "meter" as const, value: Math.min(1, usage.used / usage.daily), text: line };
  return input.form === "project" ? { ...meter, tip: text.projectLimits } : meter;
}

/** The badge beside the picker. The relay key comes from the group's words, so without a group nothing is dialled. */
export function relayState(s: { form: RelayForm; grouped: boolean; connected: boolean }, text: RelayCardText): { tone: "neutral" | "ok" | "warn"; word: string } {
  if (!s.grouped) return { tone: "neutral", word: text.noGroup };
  return s.connected ? { tone: "ok", word: text.connected } : { tone: "warn", word: text.notConnected };
}

/** What to check once the instance is paired and its relay cannot be reached, or null while there is nothing to check. */
export function relayCheck(
  s: { form: RelayForm; paired: boolean; connected: boolean; projectHost: string },
  text: RelayCardText,
): { title: string; lead: string; items: string[]; again: string } | null {
  if (!s.paired || s.connected) return null;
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
  if (form === "instance") return `https://${app.toLowerCase().replace(/[^a-z0-9]+/g, "")}.example.org`;
  return "";
}

/** The address field of a route, or null where the route needs none: the relay on the own route, this instance from outside on the instance route. */
export function relayAddressField(form: RelayForm, text: RelayCardText, app: string): { label: string; example: string } | null {
  if (form === "own") return { label: text.address, example: relayAddressExample(form, app) };
  if (form === "instance") return { label: text.serveAddress, example: relayAddressExample(form, app) };
  return null;
}

// Without a scheme, URL would take "relay.lan:8443" for scheme and path, so
// such an address is read as if it started with wss://.
export function relayHost(url: string): string {
  const typed = url.trim();
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `wss://${typed}`).host;
  } catch {
    return url;
  }
}

/** Where an instance answers the others that use it as their relay. */
export const RELAY_SERVE_PATH = "/relay/connect";

/** The route of a stored setting: an instance that serves the relay shows the instance route, whatever relay it dials itself. */
export function relayFormOf(config: { mode: RelayMode; serve: boolean }): RelayForm {
  return config.serve ? "instance" : config.mode;
}

// The others follow a served relay by themselves and keep meeting on the
// project relay, so an instance that serves stays there too and is found
// again by anyone who missed the change.
export function relayModeOf(form: RelayForm): RelayMode {
  return form === "instance" ? "project" : form;
}

/** The routes an instance offers: serving the relay only where the others can reach it. */
export function relayFormsFor(canServe: boolean): RelayForm[] {
  return RELAY_FORMS.filter((f) => canServe || f !== "instance");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const GLYPH = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const FACT_GLYPHS: Record<RelayFact["kind"], string> = {
  route: '<path d="M2.8 5.6h9.6M10 3.2l2.4 2.4L10 8M13.2 10.4H3.6M6 8l-2.4 2.4L6 12.8"/>',
  need: '<path d="M5 2.5h6M5 2.5a1 1 0 0 0-1 1V14h8V3.5a1 1 0 0 0-1-1"/><path d="M6.2 7.3l1.3 1.3 2.4-2.6M6.2 11h3.6"/>',
  cert: '<path d="M8 1.6 13.2 3.7v4c0 3.1-2.2 5.4-5.2 6.7-3-1.3-5.2-3.6-5.2-6.7v-4z"/><path d="M5.8 8.1 7.4 9.7 10.4 6.4"/>',
  e2e: '<rect x="3" y="7" width="10" height="7" rx="1.6" fill="currentColor" stroke="none"/><path d="M5.2 7V5.1a2.8 2.8 0 0 1 5.6 0V7"/>',
};

/** The glyph at the start of a fact line. */
export function relayFactGlyph(kind: RelayFact["kind"]): string {
  return `${GLYPH}${FACT_GLYPHS[kind]}</svg>`;
}

const PIC: Record<RelayForm, keyof RelayCardText> = { project: "picRelay", own: "picRelay", instance: "picInstance" };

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

const area = (x: number, label: string) =>
  `<rect class="glim-relay-area" x="${x}" y="20" width="104" height="98" rx="18"/><polygon class="glim-relay-area-lit" points="${x},20 ${x + 104},20 ${x},118"/><text class="glim-relay-caption" x="${x + 52}" y="138" font-size="12" text-anchor="middle">${esc(label)}</text>`;

// Wide enough for the label at the picture's 9.5 units, so a long translation keeps its ground.
const pill = (x: number, y: number, label: string) => {
  const width = Math.max(44, Math.round(label.length * 5.8 + 16));
  return at(x, y, `<rect class="glim-relay-pill" x="${-width / 2}" y="-9" width="${width}" height="18" rx="6"/><text class="glim-relay-pill-text" y="3.5" font-size="9.5" text-anchor="middle">${esc(label)}</text>`);
};

// An instance by its top left corner: the app's mark where it hands one in, the accent node where not.
const instance = (x: number, y: number, side: "here" | "there", mark?: string) => {
  const drawn = mark ? `<image href="${esc(mark)}" x="${x - 4}" y="${y - 6}" width="64" height="64"/>` : `<circle class="glim-relay-node" cx="${x + 28}" cy="${y + 26}" r="22"/>`;
  return `<g data-relay-node="${side}">${drawn}</g>`;
};

const PARLEYPORT = PARLEYPORT_SVG.replace(/^<svg xmlns="[^"]*"/, '<svg x="150" y="40" width="60" height="58"');

// An own relay as a small box sending, lit from the top left like the plates.
const OWN_RELAY =
  '<g class="glim-relay-box">' +
  '<path class="glim-relay-box-wave" d="M172 40a11 11 0 0 1 16 0M166.5 34.5a19 19 0 0 1 27 0"/>' +
  '<rect class="glim-relay-box-body" x="157" y="47" width="46" height="46" rx="10"/>' +
  '<polygon class="glim-relay-box-lit" points="157,47 203,47 157,93"/>' +
  '<rect class="glim-relay-box-slot" x="165" y="58" width="22" height="5" rx="2.5"/>' +
  '<rect class="glim-relay-box-slot" x="165" y="77" width="22" height="5" rx="2.5"/>' +
  '<circle class="glim-relay-box-led" cx="194" cy="60.5" r="2.5"/>' +
  '<circle class="glim-relay-box-led" cx="194" cy="79.5" r="2.5"/>' +
  "</g>";

// The host the own relay is reached at, short enough for its pill.
function ownHost(address: string): string {
  const host = relayHost(address.trim() || relayAddressExample("own", ""));
  return host.length > 30 ? `${host.slice(0, 28)}…` : host;
}

// The way drawn twice: a soft track for its whole length and the moving dashes on it.
const way = (d: string, cls = "glim-relay-path") => `<path class="glim-relay-track" d="${d}"/><path class="${cls}" d="${d}"/>`;

// A piece of the picture at its depth, the networks at the back and the letters nearest.
const part = (name: string, layer: number, inner: string) => `<g data-part="${name}"${layer ? ` class="glim-art-l${layer}"` : ""}>${inner}</g>`;

/**
 * The picture beside the facts: two networks, an instance in each, and how a
 * message gets across. A relay passes sealed letters on, and an instance that
 * is the relay takes them itself. It draws with the theme's tokens through its
 * classes, takes the hue of the card it sits in, comes together from its depths
 * like every picture and moves only where the motion engine lets it. `mark` is
 * the app's own logo as a URL or data URI, `address` the own relay as typed.
 */
export function relayRouteSvg(form: RelayForm, text: RelayCardText, app = "", mark?: string, address = ""): string {
  const areas = part("networks", 0, area(8, text.yourNetwork) + area(248, text.otherNetwork));
  let body: string;
  if (form === "instance") {
    body =
      areas +
      part("way", 1, way("M90 70 Q180 46 270 70") + at(60, 70, '<circle class="glim-relay-ring glim-relay-home" r="34"/>')) +
      part("here", 3, `<g class="glim-relay-hop glim-relay-home">${instance(32, 42, "here", mark)}</g>` + pill(60, 114, text.relay)) +
      part("there", 2, instance(272, 42, "there", mark)) +
      part("letters", 4, travel("M90 70 Q180 46 270 70", "arc") + travel("M270 70 Q180 46 90 70", "arc", true) + parked(180, 58));
  } else {
    body =
      areas +
      part("way", 1, way("M96 70 Q122 59 146 70 M214 70 Q238 81 264 70")) +
      part("here", 2, instance(32, 42, "here", mark)) +
      part("there", 2, instance(272, 42, "there", mark)) +
      part(
        "relay",
        3,
        form === "own"
          ? `<g class="glim-relay-hop" data-relay-node="relay">${OWN_RELAY}</g>` +
              `<text class="glim-relay-name" x="180" y="138" font-size="12" text-anchor="middle">${esc(text.yourRelay)}</text>` +
              pill(180, 155, ownHost(address))
          : `<g class="glim-relay-hop" data-relay-node="relay">${PARLEYPORT}</g>` +
              '<text class="glim-relay-name" x="180" y="138" font-size="12" text-anchor="middle">ParleyPort</text>',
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
