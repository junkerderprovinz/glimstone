import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  RELAY_FORMS,
  relayCheck,
  relayFactGlyph,
  relayFacts,
  relayFormOf,
  relayFormsFor,
  relayHost,
  relayModeOf,
  relayAddressExample,
  relayAddressField,
  relayPlaintext,
  relayRouteSvg,
  relayReadout,
  relaySetup,
  relayState,
  relayUsageLine,
  type RelayCardInput,
} from '../src/relayCard.ts';
import { en } from '../src/relayLocales/en.ts';
import { de } from '../src/relayLocales/de.ts';

const input = (more: Partial<RelayCardInput> = {}): RelayCardInput => ({ form: 'project', app: 'ArrowLoop', projectHost: 'relay.example.org', ...more });
const kinds = (i: RelayCardInput) => relayFacts(i, en).map((f) => f.kind);

test('the three routes stand in the picker order', () => {
  assert.deepEqual(RELAY_FORMS, ['project', 'own', 'instance']);
});

test('the hint says files go directly and the picked relay carries them only when that fails', () => {
  assert.equal(en.hint, 'Your instances find each other through ParleyPort. Files go straight from instance to instance. Only when that fails does the relay you pick here carry them.');
  assert.equal(de.hint, 'Deine Instanzen finden sich über ParleyPort. Dateien gehen direkt von Instanz zu Instanz. Nur wenn das nicht klappt, trägt sie das Relay, das du hier wählst.');
});

test('the card says the route and that everything is encrypted, whatever the route', () => {
  for (const form of RELAY_FORMS) assert.deepEqual(kinds(input({ form })), ['route', 'e2e'], form);
  const facts = relayFacts(input(), en);
  assert.equal(facts[0]!.text, 'The project runs ParleyPort at relay.example.org, free of charge.');
  assert.equal(facts[1]!.tip, en.e2eTip);
});

test('the project relay needs no setup', () => {
  assert.equal(relaySetup(input(), en), null);
});

test('the setup of an own relay says what it needs, led by its label', () => {
  const steps = relaySetup(input({ form: 'own' }), en)!;
  assert.deepEqual(steps.map((f) => f.kind), ['need']);
  assert.equal(steps[0]!.lead, 'You need:');
  assert.equal(steps[0]!.text, en.ownNeed);
});

test('the setup of an instance says what it needs and names its certificate with a tip', () => {
  const steps = relaySetup(input({ form: 'instance' }), de)!;
  assert.deepEqual(steps.map((f) => f.kind), ['need', 'cert']);
  assert.equal(steps[0]!.text, de.instanceNeed);
  assert.equal(steps[1]!.text, de.instanceCert);
  assert.equal(steps[1]!.tip, de.instanceCertTip);
});

test("today's use stays out of the facts", () => {
  for (const form of RELAY_FORMS) {
    const facts = relayFacts(input({ form, usage: { used: 800_000_000, daily: 2_000_000_000 } }), en);
    assert.doesNotMatch(facts.map((f) => f.text).join(' '), /Today|MB\/s/, form);
  }
});

test('the window on what the relay sees starts by saying what the relay is', () => {
  assert.equal(en.seesLead, 'The relay passes messages between your instances when they cannot reach each other directly. They are end-to-end encrypted, so it only sees the envelope.');
  assert.equal(de.setupTitle, 'Einrichtung');
});

test('every fact starts with a glyph of its own', () => {
  const kinds = ['route', 'need', 'cert', 'e2e'] as const;
  const drawn = kinds.map((k) => relayFactGlyph(k));
  for (const [i, svg] of drawn.entries()) assert.match(svg, /^<svg [^>]*aria-hidden="true"/, kinds[i]);
  assert.equal(new Set(drawn).size, kinds.length);
});

test("the use is named in the limit's unit unless it would round to nothing", () => {
  assert.equal(relayUsageLine({ used: 800_000_000, daily: 2_000_000_000 }, en, 'en'), 'Today 0.8 GB of 2 GB');
  assert.equal(relayUsageLine({ used: 12_000_000, daily: 2_000_000_000 }, en, 'en'), 'Today 12 MB of 2 GB');
  assert.equal(relayUsageLine({ used: 0, daily: 2_000_000_000 }, en, 'en'), 'Today 0 GB of 2 GB');
  assert.equal(relayUsageLine({ used: 1_500_000_000, daily: 2_000_000_000 }, de, 'de'), 'Heute 1,5 GB von 2 GB');
});

test('a relay without a daily limit names only the use', () => {
  assert.equal(relayUsageLine({ used: 1_234_000_000, daily: 0 }, en, 'en'), 'Today 1.2 GB');
  assert.equal(relayUsageLine({ used: 45_000_000, daily: 0 }, de, 'de'), 'Heute 45 MB');
  assert.equal(relayUsageLine({ used: 0, daily: 0 }, en, 'en'), 'Today 0 B');
});

test('a daily limit shows as a meter, with the project limits as its tip on ParleyPort', () => {
  const usage = { used: 800_000_000, daily: 2_000_000_000 };
  assert.deepEqual(relayReadout(input({ usage }), en, 'en'), { kind: 'meter', value: 0.4, text: 'Today 0.8 GB of 2 GB', tip: en.projectLimits });
  assert.deepEqual(relayReadout(input({ form: 'own', usage }), en, 'en'), { kind: 'meter', value: 0.4, text: 'Today 0.8 GB of 2 GB' });
  assert.equal((relayReadout(input({ usage: { used: 3, daily: 2 } }), en, 'en') as { value: number }).value, 1);
});

test('an own relay without a limit shows the use as a line', () => {
  assert.deepEqual(relayReadout(input({ form: 'own', usage: { used: 1_234_000_000, daily: 0 } }), en, 'en'), { kind: 'used', text: 'Today 1.2 GB' });
});

test('an instance that serves shows who is connected in place of the use', () => {
  const usage = { used: 800_000_000, daily: 2_000_000_000 };
  assert.deepEqual(relayReadout(input({ form: 'instance', usage, serving: true, serveClients: 2 }), en, 'en'), { kind: 'clients', text: 'Connected right now: 2' });
  assert.deepEqual(relayReadout(input({ form: 'instance', serving: true }), en, 'en'), { kind: 'clients', text: 'Connected right now: 0' });
  assert.equal(relayReadout(input({ form: 'instance', usage }), en, 'en')!.kind, 'meter');
});

test('nothing shows next to the picker while the use is unknown', () => {
  for (const form of RELAY_FORMS) assert.equal(relayReadout(input({ form }), en, 'en'), null, form);
});

test('the state says connected, not reachable or no group', () => {
  assert.deepEqual(relayState({ form: 'project', grouped: false, connected: false }, en), { tone: 'neutral', word: 'No group yet' });
  assert.deepEqual(relayState({ form: 'own', grouped: true, connected: true }, en), { tone: 'ok', word: 'Connected' });
  assert.deepEqual(relayState({ form: 'own', grouped: true, connected: false }, en), { tone: 'warn', word: 'Relay not reachable' });
});

test('what to check shows once paired and not connected, and names the project host', () => {
  assert.equal(relayCheck({ form: 'project', paired: false, connected: false, projectHost: 'r.example.org' }, en), null);
  assert.equal(relayCheck({ form: 'project', paired: true, connected: true, projectHost: 'r.example.org' }, en), null);
  const project = relayCheck({ form: 'project', paired: true, connected: false, projectHost: 'r.example.org' }, en)!;
  assert.deepEqual(project.items, ['Can it reach the internet? It needs outgoing HTTPS on port 443 to r.example.org.', en.checkFilter]);
  assert.equal(relayCheck({ form: 'own', paired: true, connected: false, projectHost: 'r.example.org' }, en)!.items[0], en.checkOwn);
});

test('an address without TLS is told apart', () => {
  assert.ok(relayPlaintext('ws://192.168.1.5:8080'));
  assert.ok(relayPlaintext(' http://relay.lan '));
  assert.ok(!relayPlaintext('wss://relay.example.org'));
  assert.ok(!relayPlaintext(''));
});

test('the address field shows a relay, or an instance of the app reached from outside', () => {
  assert.equal(relayAddressExample('own', 'ArrowLoop'), 'wss://relay.example.org');
  assert.equal(relayAddressExample('instance', 'Arrow Loop'), 'https://arrowloop.example.org');
  assert.equal(relayAddressExample('project', 'ArrowLoop'), '');
});

test('the address field asks for the relay on the own route and for this instance on the instance route', () => {
  assert.deepEqual(relayAddressField('own', en, 'ArrowLoop'), { label: en.address, example: 'wss://relay.example.org' });
  assert.deepEqual(relayAddressField('instance', en, 'ArrowLoop'), { label: en.serveAddress, example: 'https://arrowloop.example.org' });
  assert.equal(relayAddressField('project', en, 'ArrowLoop'), null);
});

test('the host of an address, or the address when it is none', () => {
  assert.equal(relayHost('wss://relay.example.org/ws'), 'relay.example.org');
  assert.equal(relayHost('not a url'), 'not a url');
});

test('an address typed without a scheme still gives its host', () => {
  assert.equal(relayHost('relay.heim.lan:8443'), 'relay.heim.lan:8443');
  assert.equal(relayHost('relay.beispiel.de:8760/connect'), 'relay.beispiel.de:8760');
  assert.equal(relayHost('192.168.1.5:8760'), '192.168.1.5:8760');
  assert.match(relayRouteSvg('own', en, '', undefined, 'relay.heim.lan:8443'), />relay\.heim\.lan:8443<\/text>/);
});

test('the instance route is this instance serving the relay', () => {
  assert.equal(relayFormOf({ mode: 'project', relayUrl: '', serve: false }), 'project');
  assert.equal(relayFormOf({ mode: 'own', relayUrl: 'wss://relay.example.org', serve: false }), 'own');
  assert.equal(relayFormOf({ mode: 'project', relayUrl: '', serve: true }), 'instance');
  assert.equal(relayFormOf({ mode: 'own', relayUrl: 'https://al.example.org/relay/connect', serve: false }), 'own');
});

test('an instance that serves keeps the project relay as the place the others find it', () => {
  assert.equal(relayModeOf('instance'), 'project');
  assert.equal(relayModeOf('own'), 'own');
});

test('only an instance the others can reach offers to serve', () => {
  assert.deepEqual(relayFormsFor(true), ['project', 'own', 'instance']);
  assert.deepEqual(relayFormsFor(false), ['project', 'own']);
});

test('the route picture is described and draws the relay only where there is one', () => {
  const project = relayRouteSvg('project', en);
  assert.match(project, /role="img"/);
  assert.match(project, /aria-label="Two instances in different networks talk through the relay/);
  assert.match(project, /data-relay-node="relay"/);
  assert.doesNotMatch(relayRouteSvg('instance', en), /data-relay-node="relay"/);
  assert.match(relayRouteSvg('instance', { ...en, otherNetwork: 'A <b> & "c"' }), /A &lt;b&gt; &amp; &quot;c&quot;/);
});

test("the picture shows the app's mark for both instances, or the accent node without one", () => {
  const mark = 'data:image/svg+xml,%3Csvg%3E"x"';
  const withMark = relayRouteSvg('project', en, 'ArrowLoop', mark);
  assert.equal(withMark.match(/<image href="data:image\/svg\+xml,%3Csvg%3E&quot;x&quot;"/g)?.length, 2);
  assert.doesNotMatch(withMark, /class="glim-relay-node"/);
  const plain = relayRouteSvg('project', en, 'ArrowLoop');
  assert.doesNotMatch(plain, /<image /);
  assert.match(plain, /<g data-relay-node="here"><circle class="glim-relay-node"/);
  assert.match(plain, /<g data-relay-node="there"><circle class="glim-relay-node"/);
});

test('the project route shows ParleyPort in the middle', () => {
  const svg = relayRouteSvg('project', en);
  assert.match(svg, /<g class="glim-relay-hop" data-relay-node="relay"><svg /);
  assert.match(svg, />ParleyPort<\/text>/);
  assert.doesNotMatch(svg, /Your relay/);
  assert.doesNotMatch(relayRouteSvg('instance', en), /ParleyPort/);
  assert.match(relayRouteSvg('instance', en), /glim-relay-home/);
});

test('the own route shows a relay of its own in the middle, named with the host it is reached at', () => {
  const svg = relayRouteSvg('own', en, 'ArrowLoop', undefined, 'wss://relay.home.lan:8443/connect');
  assert.doesNotMatch(svg, /ParleyPort|<svg x=/);
  assert.match(svg, /<g class="glim-relay-hop" data-relay-node="relay"><g class="glim-relay-box">/);
  assert.match(svg, /<polygon class="glim-relay-box-lit"/);
  assert.match(svg, />Your relay<\/text>/);
  assert.match(svg, />relay\.home\.lan:8443<\/text>/);
  assert.match(relayRouteSvg('own', de), />Dein Relay<\/text>/);
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(css, /\.glim-relay-box-body \{[^}]*fill: var\(--pic\)/);
  assert.match(css, /\.glim-relay-box-lit \{[^}]*clip-path: inset\(0 round 10px\)/);
  assert.match(css, /\.glim-relay-box-wave \{[^}]*stroke: var\(--pic\)/);
});

test('the own relay shows the example host until an address is typed, and a long one shortened', () => {
  assert.match(relayRouteSvg('own', en), />relay\.example\.org<\/text>/);
  assert.match(relayRouteSvg('own', en, '', undefined, '  '), />relay\.example\.org<\/text>/);
  const long = relayRouteSvg('own', en, '', undefined, 'wss://relay.a-rather-long-home-domain.example.org');
  assert.match(long, />relay\.a-rather-long-home-dom\u2026<\/text>/);
});

test('the letters travel only while the picture moves and rest where it stands still', () => {
  const svg = relayRouteSvg('project', en);
  assert.equal(svg.match(/class="glim-relay-letter /g)?.length, 4);
  assert.equal(svg.match(/class="glim-relay-parked"/g)?.length, 2);
});

test('the route picture comes together like every picture, the networks at the back and the letters nearest', () => {
  for (const form of ['project', 'own', 'instance'] as const) {
    const svg = relayRouteSvg(form, en);
    assert.match(svg, /^<svg class="glim-relay-picture glim-art glim-art-scene"/, form);
    assert.match(svg, /<g data-part="networks"><rect class="glim-relay-area"/, form);
    assert.match(svg, /<g data-part="way" class="glim-art-l1">/, form);
    assert.match(svg, /<g data-part="letters" class="glim-art-l4">/, form);
  }
  assert.match(relayRouteSvg('project', en), /<g data-part="relay" class="glim-art-l3">.*<g class="glim-relay-hop"/);
});

test('the networks stand as plates lit from the top left, without a dashed edge, a plinth or anything blurred', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  const relay = css.slice(css.indexOf('.glim-relay-pic {'), css.indexOf('@keyframes glim-relay-stream'));
  assert.doesNotMatch(relay.slice(relay.indexOf('.glim-relay-area {'), relay.indexOf('}', relay.indexOf('.glim-relay-area {'))), /stroke-dasharray/);
  assert.doesNotMatch(relay, /blur\(|drop-shadow\(\S+ [1-9]/);
  for (const form of RELAY_FORMS) {
    assert.doesNotMatch(relayRouteSvg(form, en), /glim-relay-plinth/, form);
    assert.equal(relayRouteSvg(form, en).match(/<polygon class="glim-relay-area-lit"/g)?.length, 2, form);
  }
  assert.match(relay, /\.glim-relay-area-lit \{[^}]*clip-path: inset\(0 round var\(--radius-card\)\)/);
});

test('ParleyPort stands with nothing round behind it, and every way runs on a track under its dashes', () => {
  for (const form of ['project', 'own'] as const) assert.doesNotMatch(relayRouteSvg(form, en), /glim-relay-hub|<circle class="glim-relay-ring"/, form);
  assert.match(relayRouteSvg('project', en), /class="glim-relay-seal-shade"/);
  for (const form of ['project', 'instance'] as const) assert.match(relayRouteSvg(form, en), /<g data-part="way" class="glim-art-l1"><path class="glim-relay-track"/, form);
});
