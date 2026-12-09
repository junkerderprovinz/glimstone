<script lang="ts" module>
  import type { RelayCardText, RelayForm, RelayUsage } from "@glimstone/core";

  export type { RelayCardText, RelayForm, RelayUsage } from "@glimstone/core";

  export interface RelayCardProps {
    /** The card's words, `relayCardText(lang)` or the app's own. */
    text: RelayCardText;
    /** The app's name, for the instance route. */
    app: string;
    /** The interface language, which writes today's use. */
    lang: string;
    /** The route shown, `relayFormOf(config)` unless one was just picked. */
    form: RelayForm;
    /** The host of the project's relay, such as relay.example.org. */
    projectHost: string;
    /** The address of an own relay, as typed. */
    address: string;
    /** Why the address was refused. */
    addressError?: string;
    connected: boolean;
    /** Whether this instance is in a group. The relay key comes from the group's words, so without one nothing is dialled. */
    grouped: boolean;
    /** Whether this instance is paired, which brings up what to check while the relay cannot be reached. */
    paired?: boolean;
    /** Today's use of the project relay, when it reports a daily limit. */
    usage?: RelayUsage;
    /** Whether this instance can serve the relay for its group. */
    canServe?: boolean;
    serving?: boolean;
    /** How many instances use this one as their relay at the moment. */
    serveClients?: number;
    onPick: (form: RelayForm) => void;
    onAddress: (address: string) => void;
    onServe?: (on: boolean) => void;
    onRefresh?: () => void;
    /** The command that starts an own relay, such as a `docker run` line, offered to copy under the address while the own route is picked. */
    ownRelay?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
  }
</script>

<script lang="ts">
  import { fill, relayAddressExample, relayCheck, relayFacts, relayPlaintext, relayRouteSvg, relayState, RELAY_FORMS } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import CopyField from "./CopyField.svelte";
  import FieldRow from "./FieldRow.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import Selector from "./Selector.svelte";
  import TextField from "./TextField.svelte";
  import Toggle from "./Toggle.svelte";
  import Window from "./Window.svelte";
  import { IconEye, IconResetArrow } from "./glyphs.js";

  // The settings card "Relay" ("The relay card" in the design language): which
  // relay carries a group of paired instances between networks. The app keeps
  // the setting and passes it in, and hears back through the callbacks.
  let {
    text,
    app,
    lang,
    form,
    projectHost,
    address,
    addressError,
    connected,
    grouped,
    paired = false,
    usage,
    canServe = false,
    serving = false,
    serveClients = 0,
    onPick,
    onAddress,
    onServe,
    onRefresh,
    ownRelay,
    hueIndex,
  }: RelayCardProps = $props();

  let seesOpen = $state(false);
  const badge = $derived(relayState({ form, grouped, connected }, text));
  const check = $derived(relayCheck({ form, paired, connected, projectHost }, text));
  const facts = $derived(relayFacts({ form, app, projectHost, usage }, text, lang));
  const items = $derived(RELAY_FORMS.map((f) => ({ id: f, label: f === "instance" ? fill(text.instance, { app }) : text[f] })));
</script>

<div data-glim="RelayCard">
  <Card title={text.title} hint={text.hint} {hueIndex}>
    <div class="glim-relay-body" data-relay-form={form}>
      <div class="glim-relay-head">
        <Selector inline activation="manual" label={text.title} value={form} {items} onChange={(f) => onPick(f)} />
        <span class="glim-relay-state" data-relay="state">
          <Badge tone={badge.tone} size="large">{badge.word}</Badge>
        </span>
      </div>
      <div class="glim-relay-main">
        <div class="glim-relay-column">
          <ul class="glim-relay-facts">
            {#each facts as f (f.kind)}
              <li class="glim-relay-fact" data-relay-fact={f.kind}>
                {#if f.lead}<strong class="glim-relay-lead">{f.lead}</strong>{" "}{/if}{f.text}{#if f.tip}<InfoBubble tip={f.tip} />{/if}
              </li>
            {/each}
          </ul>
          {#if form === "instance" && canServe}
            <div class="glim-relay-control" data-relay="serve">
              <FieldRow label={text.serve} hint={text.serveHint}>
                <Toggle checked={serving} label={text.serve} hideLabel onChange={(on) => onServe?.(on)} />
              </FieldRow>
              {#if serving}<p class="glim-relay-said">{fill(text.serveClients, { count: serveClients })}</p>{/if}
            </div>
          {/if}
          {#if form === "own" || form === "instance"}
            <div class="glim-relay-control" data-relay="address">
              <FieldRow label={text.address}>
                <TextField mono dir="ltr" value={address} placeholder={relayAddressExample(form, app)} error={addressError} oninput={(e) => onAddress(e.currentTarget.value)} />
              </FieldRow>
              {#if !addressError && relayPlaintext(address)}
                <p class="glim-relay-warning" role="status">{text.plaintextWarning}</p>
              {/if}
            </div>
          {/if}
          {#if form === "own" && ownRelay}
            <div class="glim-relay-control" data-relay="run-own">
              <p class="glim-relay-said">{text.runOwn}</p>
              <CopyField value={ownRelay} label={text.runOwn} text={{ copy: text.copy, copied: text.copied }} />
            </div>
          {/if}
          {#if check}
            <section class="glim-relay-check" data-relay="check">
              <h3 class="glim-relay-check-title">{check.title}</h3>
              <p>{check.lead}</p>
              <ul class="glim-relay-check-items">
                {#each check.items as item (item)}<li>{item}</li>{/each}
              </ul>
              {#if onRefresh}
                <div class="glim-relay-again">
                  <Button label={check.again} labelKey="relay.checkAgain" glyph={IconResetArrow} onClick={() => onRefresh?.()} />
                </div>
              {/if}
            </section>
          {/if}
        </div>
        <div class="glim-relay-pic">{@html relayRouteSvg(form, text, app)}</div>
      </div>
      {#if form !== "off"}
        <div class="glim-relay-foot">
          <Button label={text.seesTitle} labelKey="relay.seesTitle" glyph={IconEye} data-relay="sees" onClick={() => (seesOpen = true)} />
        </div>
      {/if}
    </div>
  </Card>
  {#if seesOpen}
    <Window title={text.seesTitle} text={{ cancel: text.close, close: text.close }} onClose={() => (seesOpen = false)}>
      <ul class="glim-relay-facts">
        <li class="glim-relay-fact" data-relay-fact="sees"><strong class="glim-relay-lead">{text.seesLabel}</strong> {text.sees}</li>
        <li class="glim-relay-fact" data-relay-fact="hidden"><strong class="glim-relay-lead">{text.notSeesLabel}</strong> {text.notSees}</li>
      </ul>
    </Window>
  {/if}
</div>
