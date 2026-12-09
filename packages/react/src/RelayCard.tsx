import { useState } from "react";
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

export function RelayCard({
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
}: RelayCardProps) {
  const [seesOpen, setSeesOpen] = useState(false);
  const badge = relayState({ form, grouped, connected }, text);
  const check = relayCheck({ form, paired, connected, projectHost }, text);
  const facts = relayFacts({ form, app, projectHost, usage }, text, lang);
  const ownAddress = form === "own" || form === "instance";
  return (
    <div data-glim="RelayCard">
      <Card title={text.title} hint={text.hint} hueIndex={hueIndex}>
        <div className="glim-relay-body" data-relay-form={form}>
          <div className="glim-relay-head">
            <Selector inline activation="manual" label={text.title} value={form} items={RELAY_FORMS.map((f) => ({ id: f, label: f === "instance" ? fill(text.instance, { app }) : text[f] }))} onChange={onPick} />
            <span className="glim-relay-state" data-relay="state">
              <Badge tone={badge.tone} size="large">
                {badge.word}
              </Badge>
            </span>
          </div>
          <div className="glim-relay-main">
            <div className="glim-relay-column">
              <ul className="glim-relay-facts">
                {facts.map((f) => (
                  <li key={f.kind} className="glim-relay-fact" data-relay-fact={f.kind}>
                    {f.lead && (
                      <>
                        <strong className="glim-relay-lead">{f.lead}</strong>{" "}
                      </>
                    )}
                    {f.text}
                    {f.tip && <InfoBubble tip={f.tip} />}
                  </li>
                ))}
              </ul>
              {form === "instance" && canServe && (
                <div className="glim-relay-control" data-relay="serve">
                  <FieldRow label={text.serve} hint={text.serveHint}>
                    <Toggle checked={serving} label={text.serve} hideLabel onChange={(on) => onServe?.(on)} />
                  </FieldRow>
                  {serving && <p className="glim-relay-said">{fill(text.serveClients, { count: serveClients })}</p>}
                </div>
              )}
              {ownAddress && (
                <div className="glim-relay-control" data-relay="address">
                  <FieldRow label={text.address}>
                    <TextField mono dir="ltr" value={address} placeholder={relayAddressExample(form, app)} error={addressError} onChange={(e) => onAddress(e.target.value)} />
                  </FieldRow>
                  {!addressError && relayPlaintext(address) && (
                    <p className="glim-relay-warning" role="status">
                      {text.plaintextWarning}
                    </p>
                  )}
                </div>
              )}
              {form === "own" && ownRelay && (
                <div className="glim-relay-control" data-relay="run-own">
                  <p className="glim-relay-said">{text.runOwn}</p>
                  <CopyField value={ownRelay} label={text.runOwn} text={{ copy: text.copy, copied: text.copied }} />
                </div>
              )}
              {check && (
                <section className="glim-relay-check" data-relay="check">
                  <h3 className="glim-relay-check-title">{check.title}</h3>
                  <p>{check.lead}</p>
                  <ul className="glim-relay-check-items">
                    {check.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  {onRefresh && (
                    <div className="glim-relay-again">
                      <Button label={check.again} labelKey="relay.checkAgain" glyph={<IconResetArrow />} onClick={onRefresh} />
                    </div>
                  )}
                </section>
              )}
            </div>
            <div className="glim-relay-pic" dangerouslySetInnerHTML={{ __html: relayRouteSvg(form, text, app) }} />
          </div>
          {form !== "off" && (
            <div className="glim-relay-foot">
              <Button label={text.seesTitle} labelKey="relay.seesTitle" glyph={<IconEye />} data-relay="sees" onClick={() => setSeesOpen(true)} />
            </div>
          )}
        </div>
      </Card>
      {seesOpen && (
        <Window title={text.seesTitle} text={{ cancel: text.close, close: text.close }} onClose={() => setSeesOpen(false)}>
          <ul className="glim-relay-facts">
            <li className="glim-relay-fact" data-relay-fact="sees">
              <strong className="glim-relay-lead">{text.seesLabel}</strong> {text.sees}
            </li>
            <li className="glim-relay-fact" data-relay-fact="hidden">
              <strong className="glim-relay-lead">{text.notSeesLabel}</strong> {text.notSees}
            </li>
          </ul>
        </Window>
      )}
    </div>
  );
}
