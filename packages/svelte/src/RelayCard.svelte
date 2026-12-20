<script lang="ts" module>
  import type { RelayCardText, RelayForm, RelayRoute, RelayUsage } from "@glimstone/core";

  export type { RelayCardText, RelayForm, RelayRoute, RelayUsage } from "@glimstone/core";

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
</script>

<script lang="ts">
  import { createRawSnippet, onDestroy } from "svelte";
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
    type RelayGlyphName,
  } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import Meter from "./Meter.svelte";
  import Notice from "./Notice.svelte";
  import Selector from "./Selector.svelte";
  import TextField from "./TextField.svelte";
  import Window from "./Window.svelte";
  import { IconCheck, IconCopy } from "./glyphs.js";
  import { useDismissed } from "./dismissed.svelte.js";

  // The settings card "Relay" ("The relay card" in the design language): which
  // relay carries a group of paired instances between networks. The app keeps
  // the setting and passes it in, and hears back through the callbacks.
  let {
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
  }: RelayCardProps = $props();

  const glyph = (name: RelayGlyphName) => createRawSnippet(() => ({ render: () => `<span class="glim-relay-glyph">${relayGlyph(name)}</span>` }));
  const CheckGlyph = glyph("check");
  const InfoGlyph = glyph("info");

  const served = $derived(onServeAddress && serveAddress);
  const shown = $derived(relayShown(form, text, follows, served));
  const markForm = $derived(shown.followed ? "instance" : form);
  const relay = $derived(relayState({ form: shown.form, connected, grouped, address, checking }, text));
  const said = $derived(relaySaid(shown.form, relay.status, address, shown.text));
  const counter = $derived(relayLimitLine(shown.followed ? "instance" : shown.form, routes, usage, text, lang));
  const ways = $derived(relayWays(text, app, relayFormsFor(canServe)).map((w) => ({ id: w.form, label: w.label, glyph: glyph(w.form) })));
  const command = $derived(ownRelay ?? RELAY_RUN_COMMAND);
  const field = $props.id();
  const proxyField = `${field}-proxy`;
  const asked = $derived(relayAddressField(form, { address, addressError, serveAddress: served, serveAddressError }, text, app));
  const plaintextNotice = useDismissed(() => relayPlaintextNoticeKey(asked?.value ?? ""));
  let open = $state(false);
  const close = $derived([{ label: text.close, labelKey: "common.close", glyph: IconCheck, primary: true, wayOut: true }]);

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));
  async function copy() {
    if (!(await copyText(command))) return;
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), COPIED_MS);
  }
</script>

<div data-glim="RelayCard">
  <Card title={text.title} {hueIndex}>
    <div class="glim-relay-body" data-relay-form={form} data-relay-status={relay.status}>
      <div class="glim-relay-layout">
        <div class="glim-relay-pic" data-relay="picture">
          <span class="glim-relay-badges">
            {#each relayViaBadges(routes, text) as via (via.route)}
              <span class="glim-relay-via" data-relay="via" data-route={via.route}>
                <Badge tone={via.tone} size="large">{via.word}</Badge>
              </span>
            {/each}
            <span class="glim-relay-state" data-relay="state">
              <Badge tone={relay.tone} size="large">{relay.word}</Badge>
            </span>
          </span>
          <span class="glim-relay-art">{@html relayRouteSvg(shown.form, shown.text, app, mark, shown.followed)}</span>
          {#if said}<p class="glim-relay-said" data-relay="said" role="status">{said}</p>{/if}
        </div>
        <div class="glim-relay-side">
          <Selector class="glim-relay-ways" activation="manual" equalWidth buttonHeight label={text.title} value={form} items={ways} onChange={(f) => onPick(f)} />
          <div class="glim-relay-way" data-relay="way">
            {#each relayWayLines(shown.way.form, shown.way.text) as line (line)}<p>{line}</p>{/each}
          </div>
          {#if counter.text}
            <div class="glim-relay-count" data-relay="count">
              {#if counter.value !== undefined}<Meter size="small" value={counter.value} label={counter.text} valueText={counter.text} />{/if}
              <span class="glim-num">{counter.text}</span>
            </div>
          {/if}
          {#if asked}
            <div class="glim-relay-control" data-relay="address">
              <label for={field}>{asked.label}</label>
              <TextField
                id={field}
                mono
                dir="ltr"
                spellcheck="false"
                autocomplete="off"
                value={asked.value}
                placeholder={asked.example}
                error={asked.note}
                oninput={(e) => (form === "own" ? onAddress : onServeAddress)?.(e.currentTarget.value)}
              />
              {#if !asked.note && relayPlaintext(asked.value) && !plaintextNotice.current}
                <Notice tone="warn" onDismiss={() => (plaintextNotice.current = true)} text={componentText(lang).notice}>{text.plaintextWarning}</Notice>
              {/if}
            </div>
          {/if}
          {#if form === "own" && onProxy}
            <div class="glim-relay-control" data-relay="proxy">
              <span class="glim-relay-label">
                <label for={proxyField}>{text.proxy}</label>
                <InfoBubble tip={text.proxyHint} />
              </span>
              <TextField
                id={proxyField}
                mono
                dir="ltr"
                spellcheck="false"
                autocomplete="off"
                value={proxy}
                placeholder={text.proxyExample}
                error={proxyError}
                oninput={(e) => onProxy?.(e.currentTarget.value)}
              />
            </div>
          {/if}
          <div class="glim-relay-foot">
            {#if onRefresh}
              <Button tone="subtle" label={text.checkAgain} labelKey="relay.checkAgain" glyph={CheckGlyph} busy={checking} onClick={() => onRefresh?.()} />
            {/if}
            <Button tone="subtle" label={text.more} labelKey="relay.more" glyph={InfoGlyph} onClick={() => (open = true)} />
          </div>
        </div>
      </div>
    </div>
  </Card>
  {#if open}
    <Window class="glim-relay-window" title={relayWindowTitle(shown.way.form, shown.way.text)} text={{ cancel: text.close, close: text.close }} actions={close} onClose={() => (open = false)}>
      <section class="glim-relay-way" data-relay="way">
        <h4 class="glim-relay-way-head">
          <span class={["glim-relay-way-mark", markForm === "instance" && !mark && "glim-relay-way-mark--glyph"].filter(Boolean).join(" ")}>{@html relayWayMark(markForm, mark)}</span>
          {relayWayTitle(shown.way.form, shown.way.text)}
        </h4>
        {#each relayWayLines(shown.way.form, shown.way.text) as line (line)}<p>{line}</p>{/each}
      </section>
      <div class="glim-relay-groups">
        <section class="glim-relay-group" data-relay-group="info">
          <h3 class="glim-relay-group-head">{text.groupInfo}</h3>
          <section class="glim-relay-routes" data-relay="routes">
            <p>{text.routesLead}</p>
            <ol class="glim-relay-steps">
              {#each relayRoutes(shown.way.form, shown.way.text) as route, i (route)}
                <li><span class="glim-relay-step-num">{i + 1}</span><div class="glim-relay-step"><p>{route}</p></div></li>
              {/each}
            </ol>
          </section>
          <section class="glim-relay-e2e" data-relay="e2e">
            <h4 class="glim-relay-box-head"><span class="glim-relay-dot glim-relay-dot--ok">{@html relayGlyph("lock", 14)}</span>{text.e2eTitle}</h4>
            <p>{text.e2e}</p>
          </section>
          <div class="glim-relay-box glim-relay-pair">
            <section class="glim-relay-seen" data-relay="sees">
              <h4 class="glim-relay-box-head"><span class="glim-relay-glyph">{@html relayGlyph("eye", 18)}</span>{text.seesTitle}</h4>
              <p>{text.seesLead}</p>
              <ul class="glim-relay-list">
                {#each relaySees(text) as item (item)}<li><span class="glim-relay-dot">{@html relayGlyph("eye", 14)}</span>{item}</li>{/each}
              </ul>
            </section>
            <section class="glim-relay-seen" data-relay="hidden">
              <h4 class="glim-relay-box-head"><span class="glim-relay-glyph">{@html relayGlyph("eyeOff", 18)}</span>{text.notSeesTitle}</h4>
              <ul class="glim-relay-list">
                {#each relayHidden(text) as item (item)}<li><span class="glim-relay-dot glim-relay-dot--ok">{@html relayGlyph("lock", 14)}</span>{item}</li>{/each}
              </ul>
            </section>
          </div>
        </section>
        <section class="glim-relay-group" data-relay-group="setup">
          <h3 class="glim-relay-group-head">{text.groupSetup}</h3>
          <section class="glim-relay-box" data-relay="setup">
            <h4 class="glim-relay-box-head"><span class="glim-relay-glyph">{@html relayGlyph("settings", 18)}</span>{text.setupTitle}</h4>
            <ol class="glim-relay-steps">
              {#each relaySetupSteps(shown.way.form, shown.way.text) as step, i (step.text)}
                <li>
                  <span class="glim-relay-step-num">{i + 1}</span>
                  <div class="glim-relay-step">
                    <p>{step.text}</p>
                    {#if step.command}
                      <span class="glim-copy glim-relay-copy" data-relay="command">
                        <TextField mono readonly dir="ltr" value={command} label={text.commandLabel} />
                        <Button tone="subtle" label={copied ? text.copied : text.copy} labelKey={copied ? "copied" : "copy"} glyph={copied ? IconCheck : IconCopy} onClick={copy} />
                      </span>
                    {/if}
                  </div>
                </li>
              {/each}
            </ol>
          </section>
          <section class="glim-relay-box" data-relay="check">
            <h4 class="glim-relay-box-head"><span class="glim-relay-glyph">{@html relayGlyph("check", 18)}</span>{text.checkTitle}</h4>
            <p>{text.checkLead}</p>
            <ul class="glim-relay-list">
              {#each relayChecks(shown.way.form, shown.way.text) as item (item)}<li><span class="glim-relay-dot">{@html relayGlyph("tick", 14)}</span>{item}</li>{/each}
            </ul>
          </section>
        </section>
      </div>
    </Window>
  {/if}
</div>
