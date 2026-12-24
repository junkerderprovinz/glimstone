import { createMemo, createSignal, createUniqueId, For, mergeProps, onCleanup, onMount, Show } from "solid-js";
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

export function RelayCard(props: RelayCardProps) {
  const p = mergeProps({ proxy: "", routes: [], grouped: true, checking: false, canServe: false, serveAddress: "" }, props);
  const served = () => p.onServeAddress && p.serveAddress;
  const shown = createMemo(() => relayShown(p.form, p.text, p.follows, served()));
  const state = createMemo(() => relayState({ form: shown().form, connected: p.connected, grouped: p.grouped, address: p.address, checking: p.checking }, p.text));
  const said = createMemo(() => relaySaid(shown().form, state().status, p.address, shown().text));
  const counter = createMemo(() => relayLimitLine(shown().followed ? "instance" : shown().form, p.routes, p.usage, p.text, p.lang));
  const [open, setOpen] = createSignal(false);
  const field = createUniqueId();
  const proxyField = createUniqueId();
  const asked = createMemo(() => relayAddressField(p.form, { address: p.address, addressError: p.addressError, serveAddress: served(), serveAddressError: p.serveAddressError }, p.text, p.app));
  const [plaintextHidden, setPlaintextHidden] = useDismissed(() => relayPlaintextNoticeKey(asked()?.value ?? ""));
  return (
    <div data-glim="RelayCard">
      <Card title={p.text.title} hueIndex={p.hueIndex}>
        <div class="glim-relay-body" data-relay-form={p.form} data-relay-status={state().status}>
          <div class="glim-relay-layout">
            <div class="glim-relay-pic" data-relay="picture">
              <span class="glim-relay-badges">
                <For each={relayViaBadges(p.routes, p.text)}>
                  {(via) => (
                    <span class="glim-relay-via" data-relay="via" data-route={via.route}>
                      <Badge tone={via.tone} size="large">
                        {via.word}
                      </Badge>
                    </span>
                  )}
                </For>
                <span class="glim-relay-state" data-relay="state">
                  <Badge tone={state().tone} size="large">
                    {state().word}
                  </Badge>
                </span>
              </span>
              <span class="glim-relay-art" innerHTML={relayRouteSvg(shown().form, shown().text, p.app, p.mark, shown().followed)} />
              <Show when={said()}>
                <p class="glim-relay-said" data-relay="said" role="status">
                  {said()}
                </p>
              </Show>
            </div>
            <div class="glim-relay-side">
              <Selector
                class="glim-relay-ways"
                activation="manual"
                equalWidth
                buttonHeight
                label={p.text.title}
                value={p.form}
                items={relayWays(p.text, p.app, relayFormsFor(p.canServe)).map((w) => ({ id: w.form, label: w.label, glyph: () => <Glyph name={w.form} /> }))}
                onChange={(f) => p.onPick(f)}
              />
              <div class="glim-relay-way" data-relay="way">
                <For each={relayWayLines(shown().way.form, shown().way.text)}>{(line) => <p>{line}</p>}</For>
              </div>
              <Show when={counter().text}>
                <div class="glim-relay-count" data-relay="count">
                  <Show when={counter().value !== undefined}>
                    <Meter size="small" value={counter().value ?? 0} label={counter().text} valueText={counter().text} />
                  </Show>
                  <span class="glim-num">{counter().text}</span>
                </div>
              </Show>
              <Show when={asked()}>
                {(ask) => (
                  <div class="glim-relay-control" data-relay="address">
                    <label for={field}>{ask().label}</label>
                    <TextField
                      id={field}
                      mono
                      dir="ltr"
                      spellcheck={false}
                      autocomplete="off"
                      value={ask().value}
                      placeholder={ask().example}
                      error={ask().note}
                      onInput={(e) => (p.form === "own" ? p.onAddress(e.currentTarget.value) : p.onServeAddress?.(e.currentTarget.value))}
                    />
                    <Show when={!ask().note && relayPlaintext(ask().value) && !plaintextHidden()}>
                      <Notice tone="warn" onDismiss={() => setPlaintextHidden(true)} text={componentText(p.lang).notice}>
                        {p.text.plaintextWarning}
                      </Notice>
                    </Show>
                  </div>
                )}
              </Show>
              <Show when={p.form === "own" && p.onProxy}>
                {(onProxy) => (
                  <div class="glim-relay-control" data-relay="proxy">
                    <span class="glim-relay-label">
                      <label for={proxyField}>{p.text.proxy}</label>
                      <InfoBubble tip={p.text.proxyHint} />
                    </span>
                    <TextField
                      id={proxyField}
                      mono
                      dir="ltr"
                      spellcheck={false}
                      autocomplete="off"
                      value={p.proxy}
                      placeholder={p.text.proxyExample}
                      error={p.proxyError}
                      onInput={(e) => onProxy()(e.currentTarget.value)}
                    />
                  </div>
                )}
              </Show>
              <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-relay-foot">
                <Show when={p.onRefresh}>
                  {(refresh) => <Button tone="subtle" label={p.text.checkAgain} labelKey="relay.checkAgain" glyph={<Glyph name="check" />} busy={p.checking} onClick={() => refresh()()} />}
                </Show>
                <Button tone="subtle" label={p.text.more} labelKey="relay.more" glyph={<Glyph name="info" />} onClick={() => setOpen(true)} />
              </div>
            </div>
          </div>
        </div>
      </Card>
      <Show when={open()}>
        <RelayWindow text={shown().way.text} form={shown().way.form} markForm={shown().followed ? "instance" : p.form} mark={p.mark} command={p.ownRelay ?? RELAY_RUN_COMMAND} onClose={() => setOpen(false)} />
      </Show>
    </div>
  );
}

function RelayWindow(props: { text: RelayCardText; form: RelayForm; markForm: RelayForm; mark?: string; command: string; onClose: () => void }) {
  const close = () => [{ label: props.text.close, labelKey: "common.close", glyph: <IconCheck />, primary: true, wayOut: true }];
  return (
    <Window title={relayWindowTitle(props.form, props.text)} class="glim-relay-window" text={{ cancel: props.text.close, close: props.text.close }} actions={close()} onClose={props.onClose}>
      <section class="glim-relay-way" data-relay="way">
        <h4 class="glim-relay-way-head">
          <span class={props.markForm === "instance" && !props.mark ? "glim-relay-way-mark glim-relay-way-mark--glyph" : "glim-relay-way-mark"} innerHTML={relayWayMark(props.markForm, props.mark)} />
          {relayWayTitle(props.form, props.text)}
        </h4>
        <For each={relayWayLines(props.form, props.text)}>{(line) => <p>{line}</p>}</For>
      </section>
      <div class="glim-relay-groups">
        <section class="glim-relay-group" data-relay-group="info">
          <h3 class="glim-relay-group-head">{props.text.groupInfo}</h3>
          <section class="glim-relay-routes" data-relay="routes">
            <p>{props.text.routesLead}</p>
            <Steps items={relayRoutes(props.form, props.text)} />
          </section>
          <section class="glim-relay-e2e" data-relay="e2e">
            <h4 class="glim-relay-box-head">
              <Glyph name="lock" px={14} class="glim-relay-dot glim-relay-dot--ok" />
              {props.text.e2eTitle}
            </h4>
            <p>{props.text.e2e}</p>
          </section>
          <div class="glim-relay-box glim-relay-pair">
            <section class="glim-relay-seen" data-relay="sees">
              <h4 class="glim-relay-box-head">
                <Glyph name="eye" px={18} />
                {props.text.seesTitle}
              </h4>
              <p>{props.text.seesLead}</p>
              <List items={relaySees(props.text)} glyph="eye" />
            </section>
            <section class="glim-relay-seen" data-relay="hidden">
              <h4 class="glim-relay-box-head">
                <Glyph name="eyeOff" px={18} />
                {props.text.notSeesTitle}
              </h4>
              <List items={relayHidden(props.text)} glyph="lock" ok />
            </section>
          </div>
        </section>
        <section class="glim-relay-group" data-relay-group="setup">
          <h3 class="glim-relay-group-head">{props.text.groupSetup}</h3>
          <section class="glim-relay-box" data-relay="setup">
            <h4 class="glim-relay-box-head">
              <Glyph name="settings" px={18} />
              {props.text.setupTitle}
            </h4>
            <ol class="glim-relay-steps">
              <For each={relaySetupSteps(props.form, props.text)}>
                {(step, i) => (
                  <li>
                    <span class="glim-relay-step-num">{i() + 1}</span>
                    <div class="glim-relay-step">
                      <p>{step.text}</p>
                      <Show when={step.command}>
                        <Command value={props.command} label={props.text.commandLabel} text={props.text} />
                      </Show>
                    </div>
                  </li>
                )}
              </For>
            </ol>
          </section>
          <section class="glim-relay-box" data-relay="check">
            <h4 class="glim-relay-box-head">
              <Glyph name="check" px={18} />
              {props.text.checkTitle}
            </h4>
            <p>{props.text.checkLead}</p>
            <List items={relayChecks(props.form, props.text)} glyph="tick" />
          </section>
        </section>
      </div>
    </Window>
  );
}

function Steps(props: { items: string[] }) {
  return (
    <ol class="glim-relay-steps">
      <For each={props.items}>
        {(item, i) => (
          <li>
            <span class="glim-relay-step-num">{i() + 1}</span>
            <div class="glim-relay-step">
              <p>{item}</p>
            </div>
          </li>
        )}
      </For>
    </ol>
  );
}

function List(props: { items: string[]; glyph: RelayGlyphName; ok?: boolean }) {
  return (
    <ul class="glim-relay-list">
      <For each={props.items}>
        {(item) => (
          <li>
            <Glyph name={props.glyph} px={14} class={props.ok ? "glim-relay-dot glim-relay-dot--ok" : "glim-relay-dot"} />
            {item}
          </li>
        )}
      </For>
    </ul>
  );
}

// The command in a read-only field with its copy button, which says Copied for a moment.
function Command(props: { value: string; label: string; text: RelayCardText }) {
  const [copied, setCopied] = createSignal(false);
  let timer: number | undefined;
  onCleanup(() => clearTimeout(timer));
  async function copy() {
    if (!(await copyText(props.value))) return;
    setCopied(true);
    clearTimeout(timer);
    timer = window.setTimeout(() => setCopied(false), COPIED_MS);
  }
  return (
    <span class="glim-copy glim-relay-copy" data-relay="command">
      <TextField mono readOnly dir="ltr" value={props.value} label={props.label} />
      <Button tone="subtle" label={copied() ? props.text.copied : props.text.copy} labelKey={copied() ? "copied" : "copy"} glyph={copied() ? <IconCheck /> : <IconCopy />} onClick={copy} />
    </span>
  );
}

function Glyph(props: { name: RelayGlyphName; px?: number; class?: string }) {
  return <span class={props.class ?? "glim-relay-glyph"} innerHTML={relayGlyph(props.name, props.px)} />;
}
