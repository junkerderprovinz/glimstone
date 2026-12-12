import { createMemo, createSignal, For, mergeProps, Show } from "solid-js";
import {
  fill,
  relayAddressField,
  relayCheck,
  relayFactGlyph,
  relayFacts,
  relayFormsFor,
  relayPlaintext,
  relayReadout,
  relayRouteSvg,
  relayState,
  type RelayCardText,
  type RelayForm,
  type RelayUsage,
} from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { CopyField } from "./CopyField.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { IconClose, IconEye, IconResetArrow } from "./glyphs.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { Meter } from "./Meter.tsx";
import { Selector } from "./Selector.tsx";
import { TextField } from "./TextField.tsx";
import { Window } from "./Window.tsx";

export type { RelayCardText, RelayForm, RelayUsage } from "@glimstone/core";

// The settings card "Relay" ("The relay card" in the design language): which
// relay carries a group of paired instances between networks. The app keeps
// the setting and passes it in, and hears back through the callbacks.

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
  /** The command that starts an own relay, such as a `docker run` line, offered to copy under the address while the own route is picked. */
  ownRelay?: string;
  /** The app's own logo as a URL or data URI, drawn for both instances in the picture. Without one they are accent dots. */
  mark?: string;
  /** The card's rainbow position. */
  hueIndex?: number;
}

export function RelayCard(props: RelayCardProps) {
  const p = mergeProps({ paired: false, canServe: false, serving: false, serveClients: 0 }, props);
  const badge = createMemo(() => relayState({ form: p.form, grouped: p.grouped, connected: p.connected }, p.text));
  const check = createMemo(() => relayCheck({ form: p.form, paired: p.paired, connected: p.connected, projectHost: p.projectHost }, p.text));
  const facts = createMemo(() => relayFacts({ form: p.form, app: p.app, projectHost: p.projectHost }, p.text));
  const readout = createMemo(() =>
    relayReadout({ form: p.form, app: p.app, projectHost: p.projectHost, usage: p.usage, serving: p.serving, serveClients: p.serveClients }, p.text, p.lang),
  );
  const meter = () => {
    const r = readout();
    return r?.kind === "meter" ? r : null;
  };
  const [seesOpen, setSeesOpen] = createSignal(false);
  const field = createMemo(() => relayAddressField(p.form, p.text, p.app));
  return (
    <div data-glim="RelayCard">
      <Card title={p.text.title} hint={p.text.hint} hueIndex={p.hueIndex}>
        <div class="glim-relay-body" data-relay-form={p.form}>
          <div class="glim-relay-head">
            <Selector
              inline
              activation="manual"
              label={p.text.title}
              value={p.form}
              items={relayFormsFor(p.canServe).map((f) => ({ id: f, label: f === "instance" ? fill(p.text.instance, { app: p.app }) : p.text[f] }))}
              onChange={(f) => p.onPick(f)}
            />
            <Show when={readout()}>
              {(r) => (
                <div class="glim-relay-readout" data-relay="readout" data-relay-readout={r().kind}>
                  <Show when={meter()}>{(m) => <Meter size="small" value={m().value} label={m().text} valueText={m().text} />}</Show>
                  <span class="glim-num">{r().text}</span>
                  <Show when={meter()?.tip}>{(tip) => <InfoBubble tip={tip()} />}</Show>
                </div>
              )}
            </Show>
            <span class="glim-relay-state" data-relay="state">
              <Badge tone={badge().tone} size="large">
                {badge().word}
              </Badge>
            </span>
          </div>
          <div class="glim-relay-main">
            <div class="glim-relay-column">
              <ul class="glim-relay-facts">
                <For each={facts()}>
                  {(f) => (
                    <li class="glim-relay-fact" data-relay-fact={f.kind}>
                      <span class="glim-relay-fact-glyph" innerHTML={relayFactGlyph(f.kind)} />
                      <span class="glim-relay-fact-text">
                        <Show when={f.lead}>
                          <strong class="glim-relay-lead">{f.lead}</strong>{" "}
                        </Show>
                        {f.text}
                        <Show when={f.tip}>{(tip) => <InfoBubble tip={tip()} />}</Show>
                      </span>
                    </li>
                  )}
                </For>
              </ul>
              <Show when={field()}>
                {(f) => (
                  <div class="glim-relay-control" data-relay="address">
                    <FieldRow label={f().label}>
                      <TextField mono dir="ltr" value={p.address} placeholder={f().example} error={p.addressError} onInput={(e) => p.onAddress(e.currentTarget.value)} />
                    </FieldRow>
                    <Show when={p.form === "own" && !p.addressError && relayPlaintext(p.address)}>
                      <p class="glim-relay-warning" role="status">
                        {p.text.plaintextWarning}
                      </p>
                    </Show>
                  </div>
                )}
              </Show>
              <Show when={p.form === "own" && p.ownRelay}>
                {(command) => (
                  <div class="glim-relay-control" data-relay="run-own">
                    <p class="glim-relay-said">{p.text.runOwn}</p>
                    <CopyField value={command()} label={p.text.runOwn} text={{ copy: p.text.copy, copied: p.text.copied }} />
                  </div>
                )}
              </Show>
              <Show when={check()}>
                {(c) => (
                  <section class="glim-relay-check" data-relay="check">
                    <h3 class="glim-relay-check-title">{c().title}</h3>
                    <p>{c().lead}</p>
                    <ul class="glim-relay-check-items">
                      <For each={c().items}>{(item) => <li>{item}</li>}</For>
                    </ul>
                    <Show when={p.onRefresh}>
                      <div class="glim-relay-again">
                        <Button label={c().again} labelKey="relay.checkAgain" glyph={<IconResetArrow />} onClick={() => p.onRefresh?.()} />
                      </div>
                    </Show>
                  </section>
                )}
              </Show>
              <Button class="glim-relay-sees-open" tone="subtle" label={p.text.seesTitle} labelKey="relay.seesTitle" glyph={<IconEye />} onClick={() => setSeesOpen(true)} />
            </div>
            <div class="glim-relay-pic" innerHTML={relayRouteSvg(p.form, p.text, p.app, p.mark)} />
          </div>
        </div>
      </Card>
      <Show when={seesOpen()}>
        <Window title={p.text.seesTitle} size="small" text={{ cancel: p.text.close, close: p.text.close }} actions={[{ label: p.text.close, labelKey: "common.close", glyph: <IconClose />, wayOut: true }]} onClose={() => setSeesOpen(false)}>
          <div class="glim-relay-sees" data-relay="sees">
            <p>
              <strong class="glim-relay-lead">{p.text.seesLabel}</strong> {p.text.sees}
            </p>
            <p>
              <strong class="glim-relay-lead">{p.text.notSeesLabel}</strong> {p.text.notSees}
            </p>
          </div>
        </Window>
      </Show>
    </div>
  );
}
