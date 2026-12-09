import { createMemo, createSignal, For, mergeProps, Show } from "solid-js";
import {
  fill,
  relayAddressExample,
  relayCheck,
  relayFacts,
  relayPlaintext,
  relayRouteSvg,
  relayState,
  RELAY_FORMS,
  type RelayCardText,
  type RelayForm,
  type RelayUsage,
} from "@glimstone/core";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { CopyField } from "./CopyField.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { IconEye, IconResetArrow } from "./glyphs.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { Selector } from "./Selector.tsx";
import { TextField } from "./TextField.tsx";
import { Toggle } from "./Toggle.tsx";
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

export function RelayCard(props: RelayCardProps) {
  const p = mergeProps({ paired: false, canServe: false, serving: false, serveClients: 0 }, props);
  const [seesOpen, setSeesOpen] = createSignal(false);
  const badge = createMemo(() => relayState({ form: p.form, grouped: p.grouped, connected: p.connected }, p.text));
  const check = createMemo(() => relayCheck({ form: p.form, paired: p.paired, connected: p.connected, projectHost: p.projectHost }, p.text));
  const facts = createMemo(() => relayFacts({ form: p.form, app: p.app, projectHost: p.projectHost, usage: p.usage }, p.text, p.lang));
  const ownAddress = () => p.form === "own" || p.form === "instance";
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
              items={RELAY_FORMS.map((f) => ({ id: f, label: f === "instance" ? fill(p.text.instance, { app: p.app }) : p.text[f] }))}
              onChange={(f) => p.onPick(f)}
            />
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
                      <Show when={f.lead}>
                        <strong class="glim-relay-lead">{f.lead}</strong>{" "}
                      </Show>
                      {f.text}
                      <Show when={f.tip}>{(tip) => <InfoBubble tip={tip()} />}</Show>
                    </li>
                  )}
                </For>
              </ul>
              <Show when={p.form === "instance" && p.canServe}>
                <div class="glim-relay-control" data-relay="serve">
                  <FieldRow label={p.text.serve} hint={p.text.serveHint}>
                    <Toggle checked={p.serving} label={p.text.serve} hideLabel onChange={(on) => p.onServe?.(on)} />
                  </FieldRow>
                  <Show when={p.serving}>
                    <p class="glim-relay-said">{fill(p.text.serveClients, { count: p.serveClients })}</p>
                  </Show>
                </div>
              </Show>
              <Show when={ownAddress()}>
                <div class="glim-relay-control" data-relay="address">
                  <FieldRow label={p.text.address}>
                    <TextField mono dir="ltr" value={p.address} placeholder={relayAddressExample(p.form, p.app)} error={p.addressError} onInput={(e) => p.onAddress(e.currentTarget.value)} />
                  </FieldRow>
                  <Show when={!p.addressError && relayPlaintext(p.address)}>
                    <p class="glim-relay-warning" role="status">
                      {p.text.plaintextWarning}
                    </p>
                  </Show>
                </div>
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
            </div>
            <div class="glim-relay-pic" innerHTML={relayRouteSvg(p.form, p.text, p.app)} />
          </div>
          <Show when={p.form !== "off"}>
            <div class="glim-relay-foot">
              <Button label={p.text.seesTitle} labelKey="relay.seesTitle" glyph={<IconEye />} data-relay="sees" onClick={() => setSeesOpen(true)} />
            </div>
          </Show>
        </div>
      </Card>
      <Show when={seesOpen()}>
        <Window title={p.text.seesTitle} text={{ cancel: p.text.close, close: p.text.close }} onClose={() => setSeesOpen(false)}>
          <ul class="glim-relay-facts">
            <li class="glim-relay-fact" data-relay-fact="sees">
              <strong class="glim-relay-lead">{p.text.seesLabel}</strong> {p.text.sees}
            </li>
            <li class="glim-relay-fact" data-relay-fact="hidden">
              <strong class="glim-relay-lead">{p.text.notSeesLabel}</strong> {p.text.notSees}
            </li>
          </ul>
        </Window>
      </Show>
    </div>
  );
}
