import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  RELAY_FORMS,
  relayCheck,
  relayFactGlyph,
  relayFacts,
  relayFormOf,
  relayHost,
  relayModeOf,
  relayAddressExample,
  relayPlaintext,
  relayRouteSvg,
  relayState,
  relayUsageLine,
  type RelayCardInput,
} from '../src/relayCard.ts';
import { en } from '../src/relayLocales/en.ts';
import { de } from '../src/relayLocales/de.ts';

const input = (more: Partial<RelayCardInput> = {}): RelayCardInput => ({ form: 'project', app: 'ArrowLoop', projectHost: 'relay.example.org', ...more });
const kinds = (i: RelayCardInput) => relayFacts(i, en, 'en').map((f) => f.kind);

test('the four routes stand in the picker order', () => {
  assert.deepEqual(RELAY_FORMS, ['project', 'own', 'instance', 'off']);
});

test('the project relay names its limits as a fact of their own', () => {
  const facts = relayFacts(input(), en, 'en');
  assert.deepEqual(facts.map((f) => f.kind), ['route', 'limits', 'need', 'e2e', 'sees', 'hidden']);
  assert.equal(facts[0]!.text, 'The project runs ParleyPort at relay.example.org, free of charge.');
  assert.equal(facts[1]!.text, 'It carries up to 5 MB/s and 2 GB a day for each group of paired instances.');
});

test('the need of the project relay says to pair the instance', () => {
  const need = relayFacts(input(), en, 'en').find((f) => f.kind === 'need')!;
  assert.equal(need.lead, 'You need:');
  assert.equal(need.text, 'Nothing. It works without setup. Just pair your instance.');
  assert.equal(relayFacts(input(), de, 'de').find((f) => f.kind === 'need')!.text, 'Nichts. Es läuft ohne Einrichtung. Kopple einfach deine Instanz.');
});

test("today's use shows for any relay that reports a daily limit", () => {
  const usage = { used: 800_000_000, daily: 2_000_000_000 };
  assert.deepEqual(kinds(input({ usage })), ['route', 'limits', 'usage', 'need', 'e2e', 'sees', 'hidden']);
  assert.equal(relayFacts(input({ usage }), en, 'en')[2]!.text, 'Today 0.8 GB of 2 GB');
  const own = { used: 299_990_000, daily: 300_000_000 };
  assert.deepEqual(kinds(input({ form: 'own', usage: own })), ['route', 'usage', 'need', 'e2e', 'sees', 'hidden']);
  assert.ok(kinds(input({ form: 'instance', usage: own })).includes('usage'));
  for (const form of ['own', 'instance'] as const) {
    assert.ok(!kinds(input({ form })).includes('usage'), form);
    assert.ok(!kinds(input({ form, usage: { used: 5, daily: 0 } })).includes('usage'), form);
  }
  assert.ok(!kinds(input({ form: 'off', usage })).includes('usage'));
});

test("an own relay never carries the project relay's limits", () => {
  for (const form of ['own', 'instance'] as const) {
    const all = relayFacts(input({ form, usage: { used: 1, daily: 2 } }), en, 'en').map((f) => f.text).join(' ');
    assert.doesNotMatch(all, /MB\/s|limit/i, form);
    assert.ok(!kinds(input({ form })).includes('limits'), form);
  }
});

test('the instance route names the app and its certificate', () => {
  const facts = relayFacts(input({ form: 'instance' }), en, 'en');
  assert.deepEqual(facts.map((f) => f.kind), ['route', 'need', 'cert', 'e2e', 'sees', 'hidden']);
  assert.equal(facts.find((f) => f.kind === 'cert')!.tip, en.instanceCertTip);
});

test('without a relay there is nothing to encrypt on the way and nothing a relay could see', () => {
  assert.deepEqual(kinds(input({ form: 'off' })), ['route', 'need']);
});

test('what the relay sees and what it does not stand in the facts with their leads', () => {
  const facts = relayFacts(input({ form: 'own' }), en, 'en');
  const sees = facts.find((f) => f.kind === 'sees')!;
  const hidden = facts.find((f) => f.kind === 'hidden')!;
  assert.equal(sees.lead, 'The relay sees:');
  assert.equal(sees.text, en.sees);
  assert.equal(hidden.lead, 'The relay does not see:');
  assert.equal(hidden.text, en.notSees);
});

test("every fact but the day's use starts with a glyph of its own", () => {
  const kinds = ['route', 'limits', 'need', 'cert', 'e2e', 'sees', 'hidden'] as const;
  const drawn = kinds.map((k) => relayFactGlyph(k));
  for (const [i, svg] of drawn.entries()) assert.match(svg, /^<svg [^>]*aria-hidden="true"/, kinds[i]);
  assert.equal(new Set(drawn).size, kinds.length);
  assert.equal(relayFactGlyph('usage'), '');
});

test("the use is named in the limit's unit unless it would round to nothing", () => {
  assert.equal(relayUsageLine({ used: 800_000_000, daily: 2_000_000_000 }, en, 'en'), 'Today 0.8 GB of 2 GB');
  assert.equal(relayUsageLine({ used: 12_000_000, daily: 2_000_000_000 }, en, 'en'), 'Today 12 MB of 2 GB');
  assert.equal(relayUsageLine({ used: 0, daily: 2_000_000_000 }, en, 'en'), 'Today 0 GB of 2 GB');
  assert.equal(relayUsageLine({ used: 1_500_000_000, daily: 2_000_000_000 }, de, 'de'), 'Heute 1,5 GB von 2 GB');
});

test('the state says connected, not reachable, no group or no relay', () => {
  assert.deepEqual(relayState({ form: 'off', grouped: true, connected: true }, en), { tone: 'neutral', word: 'No relay' });
  assert.deepEqual(relayState({ form: 'project', grouped: false, connected: false }, en), { tone: 'neutral', word: 'No group yet' });
  assert.deepEqual(relayState({ form: 'own', grouped: true, connected: true }, en), { tone: 'ok', word: 'Connected' });
  assert.deepEqual(relayState({ form: 'own', grouped: true, connected: false }, en), { tone: 'warn', word: 'Relay not reachable' });
});

test('what to check shows once paired and not connected, and names the project host', () => {
  assert.equal(relayCheck({ form: 'project', paired: false, connected: false, projectHost: 'r.example.org' }, en), null);
  assert.equal(relayCheck({ form: 'project', paired: true, connected: true, projectHost: 'r.example.org' }, en), null);
  assert.equal(relayCheck({ form: 'off', paired: true, connected: false, projectHost: 'r.example.org' }, en), null);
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
  assert.equal(relayAddressExample('instance', 'Arrow Loop'), 'https://arrowloop.example.org/relay/connect');
  assert.equal(relayAddressExample('project', 'ArrowLoop'), '');
});

test('the host of an address, or the address when it is none', () => {
  assert.equal(relayHost('wss://relay.example.org/ws'), 'relay.example.org');
  assert.equal(relayHost('not a url'), 'not a url');
});

test('the instance route is an own relay that an instance serves', () => {
  assert.equal(relayFormOf({ mode: 'project', relayUrl: '', serve: false }), 'project');
  assert.equal(relayFormOf({ mode: 'own', relayUrl: 'wss://relay.example.org', serve: false }), 'own');
  assert.equal(relayFormOf({ mode: 'own', relayUrl: 'https://al.example.org/relay/connect/', serve: false }), 'instance');
  assert.equal(relayFormOf({ mode: 'own', relayUrl: '', serve: true }), 'instance');
  assert.equal(relayModeOf('instance'), 'own');
  assert.equal(relayModeOf('off'), 'off');
});

test('the route picture is described and draws the relay only where there is one', () => {
  const project = relayRouteSvg('project', en);
  assert.match(project, /role="img"/);
  assert.match(project, /aria-label="Two instances in different networks talk through the relay/);
  assert.match(project, /data-relay-node="relay"/);
  assert.doesNotMatch(relayRouteSvg('off', en), /data-relay-node="relay"/);
  assert.match(relayRouteSvg('off', en), /data-relay-node="cross"/);
  assert.match(relayRouteSvg('instance', { ...en, otherNetwork: 'A <b> & "c"' }), /A &lt;b&gt; &amp; &quot;c&quot;/);
});

test("the picture shows the app's mark for both instances, or the accent node without one", () => {
  const mark = 'data:image/svg+xml,%3Csvg%3E"x"';
  const withMark = relayRouteSvg('project', en, 'ArrowLoop', mark);
  assert.equal(withMark.match(/<image href="data:image\/svg\+xml,%3Csvg%3E&quot;x&quot;"/g)?.length, 2);
  assert.doesNotMatch(withMark, /class="glim-relay-node"/);
  const plain = relayRouteSvg('project', en, 'ArrowLoop');
  assert.doesNotMatch(plain, /<image /);
  assert.match(plain, /<g data-relay-node="here"><rect class="glim-relay-plinth"[^>]*\/><circle class="glim-relay-node"/);
  assert.match(plain, /<g data-relay-node="there"><rect class="glim-relay-plinth"[^>]*\/><circle class="glim-relay-node"/);
});

test('a relay route shows ParleyPort in the middle, the own route marked as self-hosted', () => {
  for (const form of ['project', 'own'] as const) {
    const svg = relayRouteSvg(form, en);
    assert.match(svg, /<g class="glim-relay-hop" data-relay-node="relay"><rect class="glim-relay-plinth"[^>]*\/><svg /, form);
    assert.match(svg, />ParleyPort<\/text>/, form);
  }
  assert.match(relayRouteSvg('own', en), />Self-hosted<\/text>/);
  assert.doesNotMatch(relayRouteSvg('project', en), />Self-hosted</);
  assert.doesNotMatch(relayRouteSvg('instance', en), /ParleyPort/);
  assert.match(relayRouteSvg('instance', en), /glim-relay-home/);
});

test('the letters travel only while the picture moves and rest where it stands still', () => {
  const svg = relayRouteSvg('project', en);
  assert.equal(svg.match(/class="glim-relay-letter /g)?.length, 4);
  assert.equal(svg.match(/class="glim-relay-parked"/g)?.length, 2);
  assert.match(relayRouteSvg('off', en), /class="glim-relay-refused"/);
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

test('the networks stand as plates without a dashed edge, each instance on an offset plinth and nothing blurred', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  const relay = css.slice(css.indexOf('.glim-relay-pic {'), css.indexOf('@keyframes glim-relay-stream'));
  assert.doesNotMatch(relay.slice(relay.indexOf('.glim-relay-area {'), relay.indexOf('}', relay.indexOf('.glim-relay-area {'))), /stroke-dasharray/);
  assert.doesNotMatch(relay, /blur\(|drop-shadow\(\S+ [1-9]/);
  for (const form of ['project', 'own', 'instance', 'off'] as const) {
    const stands = form === 'project' || form === 'own' ? 3 : 2;
    assert.equal(relayRouteSvg(form, en).match(/class="glim-relay-plinth"/g)?.length, stands, form);
    assert.equal(relayRouteSvg(form, en).match(/<polygon class="glim-relay-area-lit"/g)?.length, 2, form);
  }
  assert.match(relay, /\.glim-relay-area-lit \{[^}]*clip-path: inset\(0 round var\(--radius-card\)\)/);
});

test('ParleyPort stands on its plinth with nothing round behind it, and every way runs on a track under its dashes', () => {
  for (const form of ['project', 'own'] as const) assert.doesNotMatch(relayRouteSvg(form, en), /glim-relay-hub|<circle class="glim-relay-ring"/, form);
  assert.match(relayRouteSvg('project', en), /class="glim-relay-seal-shade"/);
  for (const form of ['project', 'instance'] as const) assert.match(relayRouteSvg(form, en), /<g data-part="way" class="glim-art-l1"><path class="glim-relay-track"/, form);
});
