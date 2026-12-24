import {
  COPIED_MS,
  componentText,
  copyText,
  relayChecks,
  relayFormsFor,
  relayGlyph,
  relayHidden,
  relayLimitLine,
  relayPlaintext,
  relayPlaintextNoticeKey,
  relayRouteSvg,
  relayRoutes,
  relaySaid,
  relaySees,
  relaySetupSteps,
  relayShown,
  relayState,
  relayWayLines,
  relayWayMark,
  relayWayTitle,
  relayWays,
  relayWindowTitle,
  RELAY_RUN_COMMAND,
  relayAddressField,
  relayViaBadges,
  watchButtonRowFit,
  type RelayCardText,
  type RelayForm,
  type RelayGlyphName,
  type RelayRoute,
  type RelayUsage,
} from "@glimstone/core";
import { useEffect, useId, useRef, useState } from "react";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { IconCheck, IconCopy } from "./glyphs.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { Meter } from "./Meter.tsx";
import { Notice } from "./Notice.tsx";
import { Selector } from "./Selector.tsx";
import { TextField } from "./TextField.tsx";
import { useDismissed } from "./useDismissed.ts";
import { Window } from "./Window.tsx";

export type { RelayCardText, RelayForm, RelayRoute, RelayUsage } from "@glimstone/core";

// The settings card "Relay" ("The relay card" in the design language): which
// relay carries a group of paired instances between networks. The app keeps
// the setting and passes it in, and hears back through the callbacks.

export interface RelayCardProps {
  /** The card's words, `relayCardText(lang)` or the app's own. */
  text: RelayCardText;
  /** The app's name, for the picture of the instance way. */
  app: string;
  /** The interface language, which writes today's traffic and names a notice's cross. */
  lang: string;
  /** The chosen way, `relayFormOf(config)` unless one was just picked. */
  form: RelayForm;
  /** The address of the own ParleyPort, as typed. */
  address: string;
  /** Why the address was refused. */
  addressError?: string;
  /** The SOCKS5 proxy the app dials its own relay through, as typed. Empty dials directly. */
  proxy?: string;
  /** Why the proxy was refused. */
  proxyError?: string;
  connected: boolean;
  /** The ways the reached members take, each named by a badge beside the state. Empty while nobody is reached. */
  routes?: readonly RelayRoute[];
  /** Whether this instance is in a group. The relay key comes from the group's words, so without one nothing is dialled. */
  grouped?: boolean;
  /** A check runs right now, started by onRefresh or by the app itself. */
  checking?: boolean;
  /** What went through the relay today, both directions, with the daily limit where there is one. Without it ParleyPort shows no limit line. */
  usage?: RelayUsage;
  /** Whether the others can reach this instance, which is what offers the instance way. */
  canServe?: boolean;
  /** This instance's address from outside, as typed. Empty keeps the group on the relay it was on. */
  serveAddress?: string;
  /** Why that address was refused. */
  serveAddressError?: string;
  /** The instance of the group whose relay this one calls over, by name. The card then speaks of that one instead of ParleyPort, and leaves ParleyPort's limit out. */
  follows?: string;
  /** A way was picked. Picking the instance way means this instance serves. */
  onPick: (form: RelayForm) => void;
  onAddress: (address: string) => void;
  /** Offers the address field on the instance way. Without it the app knows the address itself. */
  onServeAddress?: (address: string) => void;
  /** Offers the proxy field on the self-hosted way. Without it the card asks for no proxy. */
  onProxy?: (proxy: string) => void;
  /** Check the relay again. Without it the card has no such button. */
  onRefresh?: () => void;
  /** The command that starts ParleyPort, offered to copy in the window of the own way. Without one it is `RELAY_RUN_COMMAND`. */
  ownRelay?: string;
  /** The app's own logo as a URL or data URI, drawn for both instances in the picture. Without one they are accent dots. */
  mark?: string;
  /** The card's rainbow position. */
  hueIndex?: number;
}

export function RelayCard({
  text,
  app,
  lang,
  form,
  address,
  addressError,
  proxy = "",
  proxyError,
  connected,
  routes = [],
  grouped = true,
  checking = false,
  usage,
  canServe = false,
  serveAddress = "",
  serveAddressError,
  follows,
  onPick,
  onAddress,
  onServeAddress,
  onProxy,
  onRefresh,
  ownRelay,
  mark,
  hueIndex,
}: RelayCardProps) {
  const served = onServeAddress && serveAddress;
  const shown = relayShown(form, text, follows, served);
  const state = relayState({ form: shown.form, connected, grouped, address, checking }, text);
  const said = relaySaid(shown.form, state.status, address, shown.text);
  const counter = relayLimitLine(shown.followed ? "instance" : shown.form, routes, usage, text, lang);
  const [open, setOpen] = useState(false);
  const field = useId();
  const proxyField = useId();
  const asked = relayAddressField(form, { address, addressError, serveAddress: served, serveAddressError }, text, app);
  const [plaintextHidden, setPlaintextHidden] = useDismissed(relayPlaintextNoticeKey(asked?.value ?? ""));
  return (
    <div data-glim="RelayCard">
      <Card title={text.title} hueIndex={hueIndex}>
        <div className="glim-relay-body" data-relay-form={form} data-relay-status={state.status}>
          <div className="glim-relay-layout">
            <div className="glim-relay-pic" data-relay="picture">
              <span className="glim-relay-badges">
                {relayViaBadges(routes, text).map((via) => (
                  <span key={via.route} className="glim-relay-via" data-relay="via" data-route={via.route}>
                    <Badge tone={via.tone} size="large">
                      {via.word}
                    </Badge>
                  </span>
                ))}
                <span className="glim-relay-state" data-relay="state">
                  <Badge tone={state.tone} size="large">
                    {state.word}
                  </Badge>
                </span>
              </span>
              <Raw html={relayRouteSvg(shown.form, shown.text, app, mark, shown.followed)} className="glim-relay-art" />
              {said && (
                <p className="glim-relay-said" data-relay="said" role="status">
                  {said}
                </p>
              )}
            </div>
            <div className="glim-relay-side">
              <Selector
                className="glim-relay-ways"
                activation="manual"
                equalWidth
                buttonHeight
                label={text.title}
                value={form}
                items={relayWays(text, app, relayFormsFor(canServe)).map((w) => ({ id: w.form, label: w.label, glyph: <Glyph name={w.form} /> }))}
                onChange={onPick}
              />
              <div className="glim-relay-way" data-relay="way">
                {relayWayLines(shown.way.form, shown.way.text).map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              {counter.text && (
                <div className="glim-relay-count" data-relay="count">
                  {counter.value !== undefined && <Meter size="small" value={counter.value} label={counter.text} valueText={counter.text} />}
                  <span className="glim-num">{counter.text}</span>
                </div>
              )}
              {asked && (
                <div key={form} className="glim-relay-control" data-relay="address">
                  <label htmlFor={field}>{asked.label}</label>
                  <TextField
                    id={field}
                    mono
                    dir="ltr"
                    spellCheck={false}
                    autoComplete="off"
                    value={asked.value}
                    placeholder={asked.example}
                    error={asked.note}
                    onChange={(e) => (form === "own" ? onAddress : onServeAddress)?.(e.target.value)}
                  />
                  {!asked.note && relayPlaintext(asked.value) && !plaintextHidden && (
                    <Notice tone="warn" onDismiss={() => setPlaintextHidden(true)} text={componentText(lang).notice}>
                      {text.plaintextWarning}
                    </Notice>
                  )}
                </div>
              )}
              {form === "own" && onProxy && (
                <div className="glim-relay-control" data-relay="proxy">
                  <span className="glim-relay-label">
                    <label htmlFor={proxyField}>{text.proxy}</label>
                    <InfoBubble tip={text.proxyHint} />
                  </span>
                  <TextField
                    id={proxyField}
                    mono
                    dir="ltr"
                    spellCheck={false}
                    autoComplete="off"
                    value={proxy}
                    placeholder={text.proxyExample}
                    error={proxyError}
                    onChange={(e) => onProxy(e.target.value)}
                  />
                </div>
              )}
              <div ref={watchButtonRowFit} className="glim-relay-foot">
                {onRefresh && <Button tone="subtle" label={text.checkAgain} labelKey="relay.checkAgain" glyph={<Glyph name="check" />} busy={checking} onClick={onRefresh} />}
                <Button tone="subtle" label={text.more} labelKey="relay.more" glyph={<Glyph name="info" />} onClick={() => setOpen(true)} />
              </div>
            </div>
          </div>
        </div>
      </Card>
      {open && <RelayWindow text={shown.way.text} form={shown.way.form} markForm={shown.followed ? "instance" : form} mark={mark} command={ownRelay ?? RELAY_RUN_COMMAND} onClose={() => setOpen(false)} />}
    </div>
  );
}

function RelayWindow({ text, form, markForm, mark, command, onClose }: { text: RelayCardText; form: RelayForm; markForm: RelayForm; mark?: string; command: string; onClose: () => void }) {
  const close = [{ label: text.close, labelKey: "common.close", glyph: <IconCheck />, primary: true, wayOut: true }];
  return (
    <Window title={relayWindowTitle(form, text)} className="glim-relay-window" text={{ cancel: text.close, close: text.close }} actions={close} onClose={onClose}>
      <section className="glim-relay-way" data-relay="way">
        <h4 className="glim-relay-way-head">
          <Raw html={relayWayMark(markForm, mark)} className={markForm === "instance" && !mark ? "glim-relay-way-mark glim-relay-way-mark--glyph" : "glim-relay-way-mark"} />
          {relayWayTitle(form, text)}
        </h4>
        {relayWayLines(form, text).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>
      <div className="glim-relay-groups">
        <section className="glim-relay-group" data-relay-group="info">
          <h3 className="glim-relay-group-head">{text.groupInfo}</h3>
          <section className="glim-relay-routes" data-relay="routes">
            <p>{text.routesLead}</p>
            <Steps items={relayRoutes(form, text)} />
          </section>
          <section className="glim-relay-e2e" data-relay="e2e">
            <h4 className="glim-relay-box-head">
              <Glyph name="lock" px={14} className="glim-relay-dot glim-relay-dot--ok" />
              {text.e2eTitle}
            </h4>
            <p>{text.e2e}</p>
          </section>
          <div className="glim-relay-box glim-relay-pair">
            <section className="glim-relay-seen" data-relay="sees">
              <h4 className="glim-relay-box-head">
                <Glyph name="eye" px={18} />
                {text.seesTitle}
              </h4>
              <p>{text.seesLead}</p>
              <List items={relaySees(text)} glyph="eye" />
            </section>
            <section className="glim-relay-seen" data-relay="hidden">
              <h4 className="glim-relay-box-head">
                <Glyph name="eyeOff" px={18} />
                {text.notSeesTitle}
              </h4>
              <List items={relayHidden(text)} glyph="lock" ok />
            </section>
          </div>
        </section>
        <section className="glim-relay-group" data-relay-group="setup">
          <h3 className="glim-relay-group-head">{text.groupSetup}</h3>
          <section className="glim-relay-box" data-relay="setup">
            <h4 className="glim-relay-box-head">
              <Glyph name="settings" px={18} />
              {text.setupTitle}
            </h4>
            <ol className="glim-relay-steps">
              {relaySetupSteps(form, text).map((step, i) => (
                <li key={step.text}>
                  <span className="glim-relay-step-num">{i + 1}</span>
                  <div className="glim-relay-step">
                    <p>{step.text}</p>
                    {step.command && <Command value={command} label={text.commandLabel} text={text} />}
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section className="glim-relay-box" data-relay="check">
            <h4 className="glim-relay-box-head">
              <Glyph name="check" px={18} />
              {text.checkTitle}
            </h4>
            <p>{text.checkLead}</p>
            <List items={relayChecks(form, text)} glyph="tick" />
          </section>
        </section>
      </div>
    </Window>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="glim-relay-steps">
      {items.map((item, i) => (
        <li key={item}>
          <span className="glim-relay-step-num">{i + 1}</span>
          <div className="glim-relay-step">
            <p>{item}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function List({ items, glyph, ok = false }: { items: string[]; glyph: RelayGlyphName; ok?: boolean }) {
  return (
    <ul className="glim-relay-list">
      {items.map((item) => (
        <li key={item}>
          <Glyph name={glyph} px={14} className={`glim-relay-dot${ok ? " glim-relay-dot--ok" : ""}`} />
          {item}
        </li>
      ))}
    </ul>
  );
}

// The command in a read-only field with its copy button, which says Copied for a moment.
function Command({ value, label, text }: { value: string; label: string; text: RelayCardText }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    if (!(await copyText(value))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  }
  return (
    <span className="glim-copy glim-relay-copy" data-relay="command">
      <TextField mono readOnly dir="ltr" value={value} label={label} />
      <Button tone="subtle" label={copied ? text.copied : text.copy} labelKey={copied ? "copied" : "copy"} glyph={copied ? <IconCheck /> : <IconCopy />} onClick={copy} />
    </span>
  );
}

const Glyph = ({ name, px, className = "glim-relay-glyph" }: { name: RelayGlyphName; px?: number; className?: string }) => <Raw html={relayGlyph(name, px)} className={className} />;

const Raw = ({ html, className }: { html: string; className?: string }) => <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
