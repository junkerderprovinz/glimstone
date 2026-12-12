<script lang="ts" module>
  import type { RelayCardText, RelayFact, RelayForm, RelayUsage } from "@glimstone/core";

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
    /** The address the route asks for, as typed: the own relay on the own route, this instance from outside on the instance route. */
    address: string;
    /** Why the address was refused. */
    addressError?: string;
    connected: boolean;
    /** Whether this instance is in a group. The relay key comes from the group's words, so without one nothing is dialled. */
    grouped: boolean;
    /** Whether this instance is paired, which brings up what to check while the relay cannot be reached. */
    paired?: boolean;
    /** Today's use, when the relay reports it. A `daily` of 0 is a relay without a limit. */
    usage?: RelayUsage;
    /** Whether the others can reach this instance, which is what offers the instance route. */
    canServe?: boolean;
    /** Whether this instance serves the relay at the moment. */
    serving?: boolean;
    /** How many instances use this one as their relay at the moment. */
    serveClients?: number;
    /** A route was picked. Picking the instance route means this instance serves, and the app stores that with the address. */
    onPick: (form: RelayForm) => void;
    onAddress: (address: string) => void;
    onRefresh?: () => void;
    /** The command that starts an own relay, such as a `docker run` line, offered to copy in the setup window of the own route. */
    ownRelay?: string;
    /** The app's own logo as a URL or data URI, drawn for both instances in the picture. Without one they are accent dots. */
    mark?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
  }
</script>

<script lang="ts">
  import { createRawSnippet } from "svelte";
  import { fill, relayAddressField, relayCheck, relayFactGlyph, relayFacts, relayFormsFor, relayPlaintext, relayReadout, relayRouteSvg, relaySetup, relayState } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import CopyField from "./CopyField.svelte";
  import FieldRow from "./FieldRow.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import Meter from "./Meter.svelte";
  import Selector from "./Selector.svelte";
  import TextField from "./TextField.svelte";
  import Window from "./Window.svelte";
  import { IconClose, IconEye, IconResetArrow } from "./glyphs.js";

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
    onRefresh,
    ownRelay,
    mark,
    hueIndex,
  }: RelayCardProps = $props();

  const badge = $derived(relayState({ form, grouped, connected }, text));
  const check = $derived(relayCheck({ form, paired, connected, projectHost }, text));
  const facts = $derived(relayFacts({ form, app, projectHost }, text));
  const readout = $derived(relayReadout({ form, app, projectHost, usage, serving, serveClients }, text, lang));
  const setup = $derived(relaySetup({ form, app, projectHost }, text));
  let seesOpen = $state(false);
  let setupOpen = $state(false);
  const closeAction = $derived([{ label: text.close, labelKey: "common.close", glyph: IconClose, wayOut: true }]);
  // The setup steps read as a checklist, the glyph their need line carries.
  const SetupGlyph = createRawSnippet(() => ({ render: () => `<span class="glim-relay-glyph">${relayFactGlyph("need")}</span>` }));
  const field = $derived(relayAddressField(form, text, app));
  const items = $derived(relayFormsFor(canServe).map((f) => ({ id: f, label: f === "instance" ? fill(text.instance, { app }) : text[f] })));
</script>

<div data-glim="RelayCard">
  <Card title={text.title} hint={text.hint} {hueIndex}>
    <div class="glim-relay-body" data-relay-form={form}>
      <div class="glim-relay-head">
        <Selector inline activation="manual" label={text.title} value={form} {items} onChange={(f) => onPick(f)} />
        {#if readout}
          <div class="glim-relay-readout" data-relay="readout" data-relay-readout={readout.kind}>
            {#if readout.kind === "meter"}<Meter size="small" value={readout.value} label={readout.text} valueText={readout.text} />{/if}
            <span class="glim-num">{readout.text}</span>
            {#if readout.kind === "meter" && readout.tip}<InfoBubble tip={readout.tip} />{/if}
          </div>
        {/if}
        <span class="glim-relay-state" data-relay="state">
          <Badge tone={badge.tone} size="large">{badge.word}</Badge>
        </span>
      </div>
      <div class="glim-relay-main">
        <div class="glim-relay-column">
          {@render factList(facts)}
          {#if field}
            <div class="glim-relay-control" data-relay="address">
              <FieldRow label={field.label}>
                <TextField mono dir="ltr" value={address} placeholder={field.example} error={addressError} oninput={(e) => onAddress(e.currentTarget.value)} />
              </FieldRow>
              {#if form === "own" && !addressError && relayPlaintext(address)}
                <p class="glim-relay-warning" role="status">{text.plaintextWarning}</p>
              {/if}
            </div>
          {/if}
          {#if check}
            <section class="glim-relay-check" data-relay="check">
              <h3 class="glim-relay-check-title">{check.title}</h3>
              <p>{check.lead}</p>
              <ul class="glim-relay-check-items">
                {#each check.items as item (item)}<li>{item}</li>{/each}
              </ul>
            </section>
          {/if}
          <div class="glim-relay-actions">
            {#if setup}
              <Button class="glim-relay-setup-open" tone="subtle" label={text.setupTitle} labelKey="relay.setupTitle" glyph={SetupGlyph} onClick={() => (setupOpen = true)} />
            {/if}
            <Button class="glim-relay-sees-open" tone="subtle" label={text.seesTitle} labelKey="relay.seesTitle" glyph={IconEye} onClick={() => (seesOpen = true)} />
            {#if check && onRefresh}
              <Button class="glim-relay-again" label={check.again} labelKey="relay.checkAgain" glyph={IconResetArrow} onClick={() => onRefresh?.()} />
            {/if}
          </div>
        </div>
        <div class="glim-relay-pic">{@html relayRouteSvg(form, text, app, mark)}</div>
      </div>
    </div>
  </Card>
  {#if seesOpen}
    <Window title={text.seesTitle} size="normal" text={{ cancel: text.close, close: text.close }} actions={closeAction} onClose={() => (seesOpen = false)}>
      <div class="glim-relay-sees" data-relay="sees">
        <p>{text.seesLead}</p>
        <p><strong class="glim-relay-lead">{text.seesLabel}</strong> {text.sees}</p>
        <p><strong class="glim-relay-lead">{text.notSeesLabel}</strong> {text.notSees}</p>
      </div>
    </Window>
  {/if}
  {#if setupOpen && setup}
    <Window title={text.setupTitle} size="normal" text={{ cancel: text.close, close: text.close }} actions={closeAction} onClose={() => (setupOpen = false)}>
      <div class="glim-relay-setup" data-relay="setup">
        {@render factList(setup)}
        {#if form === "own" && ownRelay}
          <div class="glim-relay-control" data-relay="run-own">
            <p class="glim-relay-said">{text.runOwn}</p>
            <CopyField value={ownRelay} label={text.runOwn} text={{ copy: text.copy, copied: text.copied }} />
          </div>
        {/if}
      </div>
    </Window>
  {/if}
</div>

{#snippet factList(list: RelayFact[])}
  <ul class="glim-relay-facts">
    {#each list as f (f.kind)}
      <li class="glim-relay-fact" data-relay-fact={f.kind}>
        <span class="glim-relay-fact-glyph">{@html relayFactGlyph(f.kind)}</span>
        <span class="glim-relay-fact-text">{#if f.lead}<strong class="glim-relay-lead">{f.lead}</strong>{" "}{/if}{f.text}{#if f.tip}<InfoBubble tip={f.tip} />{/if}</span>
      </li>
    {/each}
  </ul>
{/snippet}
