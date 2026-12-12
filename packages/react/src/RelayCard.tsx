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
  relaySetup,
  relayState,
  type RelayCardText,
  type RelayFact,
  type RelayForm,
  type RelayUsage,
} from "@glimstone/core";
import { useState } from "react";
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
  /** The command that starts an own relay, such as a `docker run` line, offered to copy in the setup window of the own route. */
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
}: RelayCardProps) {
  const badge = relayState({ form, grouped, connected }, text);
  const check = relayCheck({ form, paired, connected, projectHost }, text);
  const facts = relayFacts({ form, app, projectHost }, text);
  const setup = relaySetup({ form, app, projectHost }, text);
  const readout = relayReadout({ form, app, projectHost, usage, serving, serveClients }, text, lang);
  const field = relayAddressField(form, text, app);
  const [seesOpen, setSeesOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const closeAction = [{ label: text.close, labelKey: "common.close", glyph: <IconClose />, wayOut: true }];
  return (
    <div data-glim="RelayCard">
      <Card title={text.title} hint={text.hint} hueIndex={hueIndex}>
        <div className="glim-relay-body" data-relay-form={form}>
          <div className="glim-relay-head">
            <Selector inline activation="manual" label={text.title} value={form} items={relayFormsFor(canServe).map((f) => ({ id: f, label: f === "instance" ? fill(text.instance, { app }) : text[f] }))} onChange={onPick} />
            {readout && (
              <div className="glim-relay-readout" data-relay="readout" data-relay-readout={readout.kind}>
                {readout.kind === "meter" && <Meter size="small" value={readout.value} label={readout.text} valueText={readout.text} />}
                <span className="glim-num">{readout.text}</span>
                {readout.kind === "meter" && readout.tip && <InfoBubble tip={readout.tip} />}
              </div>
            )}
            <span className="glim-relay-state" data-relay="state">
              <Badge tone={badge.tone} size="large">
                {badge.word}
              </Badge>
            </span>
          </div>
          <div className="glim-relay-main">
            <div className="glim-relay-column">
              <Facts facts={facts} />
              {field && (
                <div className="glim-relay-control" data-relay="address">
                  <FieldRow label={field.label}>
                    <TextField mono dir="ltr" value={address} placeholder={field.example} error={addressError} onChange={(e) => onAddress(e.target.value)} />
                  </FieldRow>
                  {form === "own" && !addressError && relayPlaintext(address) && (
                    <p className="glim-relay-warning" role="status">
                      {text.plaintextWarning}
                    </p>
                  )}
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
                </section>
              )}
              <div className="glim-relay-actions">
                {setup && <Button className="glim-relay-setup-open" tone="subtle" label={text.setupTitle} labelKey="relay.setupTitle" glyph={<SetupGlyph />} onClick={() => setSetupOpen(true)} />}
                <Button className="glim-relay-sees-open" tone="subtle" label={text.seesTitle} labelKey="relay.seesTitle" glyph={<IconEye />} onClick={() => setSeesOpen(true)} />
                {check && onRefresh && <Button className="glim-relay-again" label={check.again} labelKey="relay.checkAgain" glyph={<IconResetArrow />} onClick={onRefresh} />}
              </div>
            </div>
            <div className="glim-relay-pic" dangerouslySetInnerHTML={{ __html: relayRouteSvg(form, text, app, mark) }} />
          </div>
        </div>
      </Card>
      {seesOpen && (
        <Window title={text.seesTitle} size="normal" text={{ cancel: text.close, close: text.close }} actions={closeAction} onClose={() => setSeesOpen(false)}>
          <div className="glim-relay-sees" data-relay="sees">
            <p>{text.seesLead}</p>
            <p>
              <strong className="glim-relay-lead">{text.seesLabel}</strong> {text.sees}
            </p>
            <p>
              <strong className="glim-relay-lead">{text.notSeesLabel}</strong> {text.notSees}
            </p>
          </div>
        </Window>
      )}
      {setupOpen && setup && (
        <Window title={text.setupTitle} size="normal" text={{ cancel: text.close, close: text.close }} actions={closeAction} onClose={() => setSetupOpen(false)}>
          <div className="glim-relay-setup" data-relay="setup">
            <Facts facts={setup} />
            {form === "own" && ownRelay && (
              <div className="glim-relay-control" data-relay="run-own">
                <p className="glim-relay-said">{text.runOwn}</p>
                <CopyField value={ownRelay} label={text.runOwn} text={{ copy: text.copy, copied: text.copied }} />
              </div>
            )}
          </div>
        </Window>
      )}
    </div>
  );
}

function Facts({ facts }: { facts: RelayFact[] }) {
  return (
    <ul className="glim-relay-facts">
      {facts.map((f) => (
        <li key={f.kind} className="glim-relay-fact" data-relay-fact={f.kind}>
          <span className="glim-relay-fact-glyph" dangerouslySetInnerHTML={{ __html: relayFactGlyph(f.kind) }} />
          <span className="glim-relay-fact-text">
            {f.lead && (
              <>
                <strong className="glim-relay-lead">{f.lead}</strong>{" "}
              </>
            )}
            {f.text}
            {f.tip && <InfoBubble tip={f.tip} />}
          </span>
        </li>
      ))}
    </ul>
  );
}

// The setup steps read as a checklist, the glyph their need line carries.
const SetupGlyph = () => <span className="glim-relay-glyph" dangerouslySetInnerHTML={{ __html: relayFactGlyph("need") }} />;
