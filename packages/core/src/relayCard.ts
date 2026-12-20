// The settings card "Relay" ("The relay card" in the design language): which
// relay carries a group of paired instances between networks, how it is doing
// and today's traffic, with everything else in its window. The app keeps the
// setting and passes values in, so the card names no route of the app's and
// works for every app built on the ParleyPort kit.

import { fill } from "./fortressText.ts";
import { PARLEYPORT_SVG } from "./relayMarks.ts";

/** The ways in the order the picker shows them. */
export const RELAY_FORMS = ["project", "own", "instance"] as const;

/** The project's ParleyPort, one the owner hosts, or this instance serving the relay for its group. */
export type RelayForm = (typeof RELAY_FORMS)[number];

/** The relay this instance dials itself. An instance that serves the relay dials the project relay as well, where the others still find it. */
export type RelayMode = "project" | "own";

/** What went through the relay today in both directions, and the daily limit where the relay has one. */
export interface RelayUsage {
  used: number;
  /** Bytes a day. Missing or 0 is a relay without a limit. */
  daily?: number;
}

export interface RelayCardText {
  title: string;
  /** The picker's labels. */
  project: string;
  own: string;
  instance: string;
  /** The heading of the own way in the window, where the label alone would be too short. */
  ownTitle: string;
  /** The line under each way where a picker shows one, `instanceSub` with `{app}`. */
  projectSub: string;
  ownSub: string;
  instanceSub: string;
  projectSentence: string;
  projectLimits: string;
  ownSentence: string;
  instanceSentence: string;
  /** What the way is while another instance serves the relay, with `{name}`. */
  followedSentence: string;
  /** With `{used}` and `{daily}`. */
  usedToday: string;
  /** Today's traffic on a relay without a limit, with `{used}`. */
  usedTodayOpen: string;
  /** The line in place of today's traffic where nothing counts toward a limit. */
  noLimitOwn: string;
  noLimitLan: string;
  noLimitYggdrasil: string;
  address: string;
  addressExample: string;
  /** The field on the instance way, for the address the others reach this instance at. */
  serveAddress: string;
  /** What the instance way is while that address is missing. */
  serveUnset: string;
  plaintextWarning: string;
  /** The optional field under the address, for an app that dials its own relay through a SOCKS5 proxy. */
  proxy: string;
  /** Kept the same in every language. */
  proxyExample: string;
  proxyHint: string;
  connected: string;
  notConnected: string;
  checking: string;
  addressMissing: string;
  noGroup: string;
  okProject: string;
  /** With `{host}`. */
  okOwn: string;
  okInstance: string;
  /** With `{name}`. */
  okFollowed: string;
  failProject: string;
  /** With `{host}`. */
  failOwn: string;
  failInstance: string;
  unsetOwn: string;
  checkingSaid: string;
  checkAgain: string;
  /** The button that opens the window. */
  more: string;
  /** The window's title per way. */
  moreProject: string;
  moreOwn: string;
  moreInstance: string;
  /** With `{name}`. */
  moreFollowed: string;
  /** The window's two groups: what the way is, and how to set it up. */
  groupInfo: string;
  groupSetup: string;
  routesLead: string;
  routeLan: string;
  /** On ParleyPort's own relay, where the node's traffic counts toward its limit. */
  routeYggdrasil: string;
  routeYggdrasilOwn: string;
  routeYggdrasilInstance: string;
  routeRelay: string;
  /** The badges at the card's top right that name the ways the members take. */
  viaLan: string;
  viaYggdrasil: string;
  viaRelay: string;
  setupTitle: string;
  setupProject: string;
  setupOwnInstall: string;
  setupOwnReach: string;
  /** With `{field}`, the address field's label. */
  setupOwnAddress: string;
  commandLabel: string;
  copy: string;
  copied: string;
  setupInstanceReach: string;
  setupInstancePath: string;
  setupInstanceDone: string;
  /** With `{name}`. */
  setupFollowed: string;
  e2eTitle: string;
  e2e: string;
  seesTitle: string;
  seesLead: string;
  seesFor: string;
  seesSize: string;
  seesIp: string;
  notSeesTitle: string;
  notSeesContent: string;
  notSeesFiles: string;
  notSeesWords: string;
  checkTitle: string;
  checkLead: string;
  checkInternet: string;
  checkProjectFilter: string;
  checkOwnRunning: string;
  checkOwnFilter: string;
  checkInstanceReach: string;
  checkInstanceProxy: string;
  checkInstanceFirewall: string;
  /** With `{name}`. */
  checkFollowedFilter: string;
  close: string;
  yourNetwork: string;
  otherNetwork: string;
  relay: string;
  /** The tag under ParleyPort in the picture of the own way. */
  selfHosted: string;
  picRelay: string;
  /** With `{app}`. */
  picInstance: string;
}

/** How ParleyPort itself is started, for the own way's setup. */
export const RELAY_RUN_COMMAND = "docker run -d --name parleyport -p 8760:8760 -p 8760:8760/udp junkerderprovinz/parleyport:latest";

export interface RelayWay {
  form: RelayForm;
  /** The picker's short label. */
  label: string;
  /** The heading where the way stands on its own. */
  title: string;
  sub: string;
}

const LABEL: Record<RelayForm, keyof RelayCardText> = { project: "project", own: "own", instance: "instance" };
const SUB: Record<RelayForm, keyof RelayCardText> = { project: "projectSub", own: "ownSub", instance: "instanceSub" };

/** The heading of a way where it stands on its own, as at the head of the window's way box. */
export function relayWayTitle(form: RelayForm, text: RelayCardText): string {
  return form === "own" ? text.ownTitle : text[LABEL[form]];
}

/** The ways with their names and the line a picker with room shows under each. */
export function relayWays(text: RelayCardText, app: string, forms: readonly RelayForm[] = RELAY_FORMS): RelayWay[] {
  return forms.map((form) => ({ form, label: text[LABEL[form]], title: relayWayTitle(form, text), sub: fill(text[SUB[form]], { app }) }));
}

/** What the chosen way is, in the card's sub-card and the window's way box. A line the app leaves empty is left out. */
export function relayWayLines(form: RelayForm, text: RelayCardText): string[] {
  if (form === "project") return [text.projectSentence, text.projectLimits].filter(Boolean);
  return [form === "own" ? text.ownSentence : text.instanceSentence];
}

/** A way with the words that tell it. */
export interface RelayTold {
  form: RelayForm;
  text: RelayCardText;
}

/**
 * The relay the group is on, for the picture and the lines about it, and in
 * `way` the picked way, for the sub-card and the window. The two differ while
 * an instance that is to serve has an empty `serveAddress`, since the others
 * cannot switch to it yet. While another instance serves the relay, this one
 * calls over it whichever ParleyPort is picked, so both name that instance.
 */
export function relayShown(form: RelayForm, text: RelayCardText, follows?: string, serveAddress?: string): RelayTold & { followed: boolean; way: RelayTold } {
  if (form === "instance" && serveAddress !== undefined && !serveAddress.trim()) {
    return { ...relayShown("project", text, follows), way: { form, text: { ...text, instanceSentence: text.serveUnset, setupInstanceDone: text.serveUnset } } };
  }
  const followed = !!follows && form !== "instance";
  const way = followed ? { form: "project" as const, text: followedText(text, follows) } : { form, text };
  return { ...way, followed, way };
}

function followedText(text: RelayCardText, name: string): RelayCardText {
  return {
    ...text,
    project: name,
    projectSentence: fill(text.followedSentence, { name }),
    projectLimits: "",
    okProject: fill(text.okFollowed, { name }),
    moreProject: fill(text.moreFollowed, { name }),
    routeYggdrasil: text.routeYggdrasilInstance,
    setupProject: fill(text.setupFollowed, { name }),
    checkProjectFilter: fill(text.checkFollowedFilter, { name }),
  };
}

/** How the relay is doing, as the badge at the card's top right says. Without a group nothing is dialled. */
export type RelayStatus = "ok" | "fail" | "unset" | "checking" | "ungrouped";

export interface RelayStateInput {
  form: RelayForm;
  connected: boolean;
  /** Whether this instance is in a group. Missing counts as grouped. */
  grouped?: boolean;
  /** The own relay's address as typed. Empty on the own way means it is missing. */
  address?: string;
  /** A check the app runs right now. */
  checking?: boolean;
}

// A missing address is the address field's to say, so the badge only says there is no connection.
const TONE: Record<RelayStatus, "ok" | "fail" | "warn" | "neutral"> = { ok: "ok", fail: "fail", unset: "fail", checking: "neutral", ungrouped: "neutral" };
const WORD: Record<RelayStatus, keyof RelayCardText> = { ok: "connected", fail: "notConnected", unset: "notConnected", checking: "checking", ungrouped: "noGroup" };

/** The status with the badge's tone and word. */
export function relayState(s: RelayStateInput, text: RelayCardText): { status: RelayStatus; tone: "ok" | "fail" | "warn" | "neutral"; word: string } {
  let status: RelayStatus;
  if (s.grouped === false) status = "ungrouped";
  else if (s.checking) status = "checking";
  else if (s.form === "own" && s.address !== undefined && !s.address.trim()) status = "unset";
  else status = s.connected ? "ok" : "fail";
  return { status, tone: TONE[status], word: text[WORD[status]] };
}

/** The line under the address field: why the app refused the address, or that there is none yet. */
export function relayAddressError(address: string, refused: string | undefined, text: RelayCardText): string | undefined {
  return refused ?? (address.trim() ? undefined : text.addressMissing);
}

export interface RelayAddresses {
  /** The own ParleyPort's, as typed, and why it was refused. */
  address: string;
  addressError?: string;
  /** This instance's from outside. Missing where the app takes none. */
  serveAddress?: string;
  serveAddressError?: string;
}

export interface RelayAddressField {
  label: string;
  value: string;
  example: string;
  /** The line under the field. */
  note?: string;
}

/** The address the picked way asks for, or undefined where it asks for none. */
export function relayAddressField(form: RelayForm, a: RelayAddresses, text: RelayCardText, app: string): RelayAddressField | undefined {
  if (form === "own") return { label: text.address, value: a.address, example: text.addressExample, note: relayAddressError(a.address, a.addressError, text) };
  if (form !== "instance" || a.serveAddress === undefined) return undefined;
  return {
    label: text.serveAddress,
    value: a.serveAddress,
    example: `https://${app.toLowerCase().replace(/[^a-z0-9]+/g, "")}.example.org`,
    note: relayAddressError(a.serveAddress, a.serveAddressError, text),
  };
}

const OK: Record<RelayForm, keyof RelayCardText> = { project: "okProject", own: "okOwn", instance: "okInstance" };
const FAIL: Record<RelayForm, keyof RelayCardText> = { project: "failProject", own: "failOwn", instance: "failInstance" };

/** The sentence under the picture: who carries the messages, or why nobody does. Empty without a group. */
export function relaySaid(form: RelayForm, status: RelayStatus, address: string, text: RelayCardText): string {
  if (status === "ungrouped") return "";
  if (status === "checking") return text.checkingSaid;
  if (status === "unset") return text.unsetOwn;
  return fill(text[status === "ok" ? OK[form] : FAIL[form]], { host: relayHost(address) });
}

// The relay's limits are set in steps of 1000, so 2 GB reads as 2 and not 1.9.
const STEP = 1000;
const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

function size(n: number, lang: string): string {
  let unit = 0;
  while (unit < UNITS.length - 1 && n >= STEP ** (unit + 1)) unit++;
  const value = n / STEP ** unit;
  const shown = new Intl.NumberFormat(lang, { maximumFractionDigits: value < 10 ? 1 : 0 }).format(value);
  return `${shown} ${UNITS[unit]}`;
}

/** Today's line, such as "Transferred today: 340 MB of 2 GB". */
export function relayUsageLine(usage: RelayUsage, text: RelayCardText, lang: string): string {
  const used = size(usage.used, lang);
  return usage.daily ? fill(text.usedToday, { used, daily: size(usage.daily, lang) }) : fill(text.usedTodayOpen, { used });
}

/**
 * The line under the way. Members that reach each other without a relay have no
 * limit, whichever relay the app follows. Once traffic crosses a relay, it counts
 * against the project's daily limit, or against the one an owner set on their own
 * relay. The text is empty on ParleyPort without usage, where the way's own line
 * names the limits already.
 */
export function relayLimitLine(form: RelayForm, routes: readonly RelayRoute[], usage: RelayUsage | undefined, text: RelayCardText, lang: string): { text: string; value?: number } {
  if (routes.length > 0 && !routes.includes("relay")) return { text: routes.includes("yggdrasil") ? text.noLimitYggdrasil : text.noLimitLan };
  if (form === "instance" || (form === "own" && !usage?.daily)) return { text: text.noLimitOwn };
  if (!usage) return { text: "" };
  return relayCounter(usage, text, lang);
}

/** Today's count, with the share of the limit for its meter where the relay has a limit. */
export function relayCounter(usage: RelayUsage, text: RelayCardText, lang: string): { text: string; value?: number } {
  const line = relayUsageLine(usage, text, lang);
  return usage.daily ? { text: line, value: Math.min(1, usage.used / usage.daily) } : { text: line };
}

const TITLE: Record<RelayForm, keyof RelayCardText> = { project: "moreProject", own: "moreOwn", instance: "moreInstance" };

export function relayWindowTitle(form: RelayForm, text: RelayCardText): string {
  return text[TITLE[form]];
}

/** A way the files of one member take: the same network, Yggdrasil, or the relay. */
export type RelayRoute = "lan" | "yggdrasil" | "relay";
export const RELAY_ROUTES = ["lan", "yggdrasil", "relay"] as const satisfies readonly RelayRoute[];

const VIA: Record<RelayRoute, { tone: "ok" | "active" | "warn"; key: "viaLan" | "viaYggdrasil" | "viaRelay" }> = {
  lan: { tone: "ok", key: "viaLan" },
  yggdrasil: { tone: "active", key: "viaYggdrasil" },
  relay: { tone: "warn", key: "viaRelay" },
};

/** The ways the reached members take, one badge each, in the colours of the pairing bars. */
export function relayViaBadges(routes: readonly RelayRoute[], text: RelayCardText): { route: RelayRoute; tone: "ok" | "active" | "warn"; word: string }[] {
  return RELAY_ROUTES.filter((r) => routes.includes(r)).map((route) => ({ route, tone: VIA[route].tone, word: text[VIA[route].key] }));
}

const YGGDRASIL: Record<RelayForm, "routeYggdrasil" | "routeYggdrasilOwn" | "routeYggdrasilInstance"> = { project: "routeYggdrasil", own: "routeYggdrasilOwn", instance: "routeYggdrasilInstance" };

/** The ways a file takes, in the order an instance tries them: the network it is on, Yggdrasil through the picked relay's node, and the relay. */
export function relayRoutes(form: RelayForm, text: RelayCardText): string[] {
  return [text.routeLan, text[YGGDRASIL[form]], text.routeRelay];
}

export interface RelaySetupStep {
  text: string;
  /** The step that offers the command to copy. */
  command?: true;
}

export function relaySetupSteps(form: RelayForm, text: RelayCardText): RelaySetupStep[] {
  if (form === "project") return [{ text: text.setupProject }];
  if (form === "own") return [{ text: text.setupOwnInstall, command: true }, { text: text.setupOwnReach }, { text: fill(text.setupOwnAddress, { field: text.address }) }];
  return [{ text: text.setupInstanceReach }, { text: text.setupInstancePath }, { text: text.setupInstanceDone }];
}

/** What the relay needs to see to deliver a message. */
export function relaySees(text: RelayCardText): string[] {
  return [text.seesFor, text.seesSize, text.seesIp];
}

/** What the end-to-end encryption keeps from the relay. */
export function relayHidden(text: RelayCardText): string[] {
  return [text.notSeesContent, text.notSeesFiles, text.notSeesWords];
}

/** What to check on this instance when the relay cannot be reached. */
export function relayChecks(form: RelayForm, text: RelayCardText): string[] {
  if (form === "project") return [text.checkInternet, text.checkProjectFilter];
  if (form === "own") return [text.checkInternet, text.checkOwnRunning, text.checkOwnFilter];
  return [text.checkInstanceReach, text.checkInstanceProxy, text.checkInstanceFirewall];
}

// An own relay without TLS still works on a LAN, but its relay key then
// travels in the clear, so the card says so.
export function relayPlaintext(address: string): boolean {
  return /^(ws|http):\/\//i.test(address.trim());
}

/** The key the warning about an address without TLS is dismissed under, one for each address. */
export function relayPlaintextNoticeKey(address: string): string {
  return `relay-plaintext-${address.trim()}`;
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

/** The way of a stored setting: an instance that serves the relay shows the instance way, whatever relay it dials itself. */
export function relayFormOf(config: { mode: RelayMode; serve: boolean }): RelayForm {
  return config.serve ? "instance" : config.mode;
}

// The others follow a served relay by themselves and keep meeting on the
// project relay, so an instance that serves stays there too and is found
// again by anyone who missed the change.
export function relayModeOf(form: RelayForm): RelayMode {
  return form === "instance" ? "project" : form;
}

/** The ways an instance offers: serving the relay only where the others can reach it. */
export function relayFormsFor(canServe: boolean): RelayForm[] {
  return RELAY_FORMS.filter((f) => canServe || f !== "instance");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const EYE = '<path d="M1.6 8s2.4-4.4 6.4-4.4S14.4 8 14.4 8s-2.4 4.4-6.4 4.4S1.6 8 1.6 8z"/>';
const GLYPHS = {
  project: '<rect x="2.5" y="2.8" width="11" height="4.4" rx="1.2"/><rect x="2.5" y="8.8" width="11" height="4.4" rx="1.2"/><path d="M5.2 5h.01M5.2 11h.01"/>',
  own: '<path d="M2.6 7.4 8 3l5.4 4.4v5.6a.8.8 0 0 1-.8.8H3.4a.8.8 0 0 1-.8-.8z"/><path d="M6.4 13.8V10.2h3.2v3.6"/>',
  instance: '<circle cx="8" cy="8.4" r="2"/><circle cx="3.2" cy="3.4" r="1.3"/><circle cx="12.8" cy="3.4" r="1.3"/><circle cx="8" cy="14" r="1.1"/><path d="M6.6 7 4.2 4.4M9.4 7l2.4-2.6M8 10.4v2.4"/>',
  lock: '<rect x="3" y="7" width="10" height="7" rx="1.6" fill="currentColor" stroke="none"/><path d="M5.2 7V5.1a2.8 2.8 0 0 1 5.6 0V7"/>',
  eye: `${EYE}<circle cx="8" cy="8" r="1.9"/>`,
  eyeOff: `${EYE}<path d="M2.6 13.4 13.4 2.6"/>`,
  tick: '<path d="M3.5 8.5l3 3 6-7"/>',
  settings: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6 5 5M11 11l1.4 1.4M3.6 12.4 5 11M11 5l1.4-1.4"/>',
  info: '<circle cx="8" cy="8" r="6"/><path d="M8 7.2v3.6M8 5h.01"/>',
  check: '<path d="M13 3v3.2H9.8"/><path d="M12.7 6.2A5 5 0 1 0 13 9.3"/>',
} as const;

export type RelayGlyphName = keyof typeof GLYPHS;

/** A line glyph of the card and its window: a way, the lock, the eyes, a tick, setup, info and the check. */
export function relayGlyph(name: RelayGlyphName, px = 16): string {
  return `<svg viewBox="0 0 16 16" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[name]}</svg>`;
}

const LOGO = PARLEYPORT_SVG.replace(/^<svg xmlns="[^"]*"/, '<svg width="30" height="29" aria-hidden="true"');

/** The mark at the head of the window's way box: ParleyPort's logo on both its ways, and for this instance the app's own `mark`, else its glyph. */
export function relayWayMark(form: RelayForm, mark?: string): string {
  if (form !== "instance") return LOGO;
  return mark ? `<img src="${esc(mark)}" width="36" height="36" alt="" draggable="false">` : relayGlyph("instance");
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

// The way drawn twice: a soft track for its whole length and the moving dashes on it.
const way = (d: string, cls = "glim-relay-path") => `<path class="glim-relay-track" d="${d}"/><path class="${cls}" d="${d}"/>`;

// A piece of the picture at its depth, the networks at the back and the letters nearest.
const part = (name: string, layer: number, inner: string) => `<g data-part="${name}"${layer ? ` class="glim-art-l${layer}"` : ""}>${inner}</g>`;

/**
 * The card's picture: two networks, an instance in each, and how a message
 * gets across. ParleyPort passes sealed letters on, tagged self-hosted on the
 * own way, and an instance that is the relay takes them itself. It draws with
 * the theme's tokens through its classes, takes the hue of the card it sits
 * in, comes together from its depths like every picture and moves only where
 * the motion engine lets it. `mark` is the app's own logo as a URL or data URI.
 * With `followed` the instance in the other network is the relay.
 */
export function relayRouteSvg(form: RelayForm, text: RelayCardText, app = "", mark?: string, followed = false): string {
  const relay = form === "instance" ? "here" : followed ? "there" : undefined;
  const areas = part("networks", 0, area(8, text.yourNetwork) + area(248, text.otherNetwork));
  let body: string;
  if (relay) {
    const node = (side: "here" | "there", x: number) => {
      const drawn = instance(x - 28, 42, side, mark);
      return side === relay ? part(side, 3, `<g class="glim-relay-hop glim-relay-home">${drawn}</g>` + pill(x, 114, text.relay)) : part(side, 2, drawn);
    };
    body =
      areas +
      part("way", 1, way("M90 70 Q180 46 270 70") + at(relay === "here" ? 60 : 300, 70, '<circle class="glim-relay-ring glim-relay-home" r="34"/>')) +
      node("here", 60) +
      node("there", 300) +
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
        `<g class="glim-relay-hop" data-relay-node="relay">${PARLEYPORT}</g>` +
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
  const label = esc(fill(text[PIC[relay ? "instance" : form]], { app }));
  return `<svg class="glim-relay-picture glim-art glim-art-scene" viewBox="0 0 360 166" role="img" aria-label="${label}">${body}</svg>`;
}
