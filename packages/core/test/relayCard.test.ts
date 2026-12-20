import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  RELAY_FORMS,
  RELAY_RUN_COMMAND,
  relayChecks,
  relayCounter,
  relayFormOf,
  relayFormsFor,
  relayGlyph,
  relayHidden,
  relayHost,
  relayModeOf,
  relayPlaintext,
  relayPlaintextNoticeKey,
  relayRouteSvg,
  relayRoutes,
  relayAddressError,
  relayAddressField,
  relaySaid,
  relaySees,
  relaySetupSteps,
  relayShown,
  relayState,
  relayUsageLine,
  relayLimitLine,
  relayViaBadges,
  relayWayLines,
  relayWayMark,
  relayWayTitle,
  relayWays,
  relayWindowTitle,
} from '../src/relayCard.ts';
import { en } from '../src/relayLocales/en.ts';
import { de } from '../src/relayLocales/de.ts';

test('the three ways stand in the picker order', () => {
  assert.deepEqual(RELAY_FORMS, ['project', 'own', 'instance']);
});

test('the picker names the ways briefly and a list of ways can add a sub line, the instance one with the app', () => {
  assert.deepEqual(relayWays(de, 'ArrowLoop'), [
    { form: 'project', label: 'ParleyPort', title: 'ParleyPort', sub: 'Das Relay des Projekts. Kostenlos, bis 2 GB am Tag.' },
    { form: 'own', label: 'Selbstgehostet', title: 'ParleyPort selbstgehostet', sub: 'Läuft bei dir unter deiner eigenen Adresse.' },
    { form: 'instance', label: 'Diese Instanz', title: 'Diese Instanz', sub: 'Diese ArrowLoop-Instanz ist das Relay der Gruppe.' },
  ]);
});

test('a way stands on its own under its full name', () => {
  assert.deepEqual(RELAY_FORMS.map((f) => relayWayTitle(f, de)), ['ParleyPort', 'ParleyPort selbstgehostet', 'Diese Instanz']);
});

test('each way says what it is in its own sub-card lines', () => {
  assert.deepEqual(relayWayLines('project', de), ['Das Projekt betreibt ParleyPort kostenlos.', 'Bis zu 5 MB/s und 2 GB am Tag für jede Gruppe gekoppelter Instanzen.']);
  assert.deepEqual(relayWayLines('own', de), ['Du betreibst ParleyPort selbst, statt das Relay des Projekts zu nutzen.']);
  assert.deepEqual(relayWayLines('instance', de), ['Diese Instanz dient deiner Gruppe als Relay. Die anderen wechseln von selbst dorthin.']);
});

test('a line the app leaves empty is left out of the way', () => {
  assert.deepEqual(relayWayLines('project', { ...de, projectLimits: '' }), ['Das Projekt betreibt ParleyPort kostenlos.']);
});

test('the state is checking while a check runs, a missing address on the own way, and otherwise the connection', () => {
  const base = { grouped: true, address: 'relay.beispiel.de:8760' };
  assert.deepEqual(relayState({ ...base, form: 'project', connected: true }, de), { status: 'ok', tone: 'ok', word: 'Verbunden' });
  assert.deepEqual(relayState({ ...base, form: 'project', connected: false }, de), { status: 'fail', tone: 'fail', word: 'Keine Verbindung' });
  assert.deepEqual(relayState({ ...base, form: 'own', connected: true, checking: true }, de), { status: 'checking', tone: 'neutral', word: 'Wird geprüft' });
  assert.equal(relayState({ ...base, form: 'own', connected: true, address: '  ' }, de).status, 'unset');
  assert.equal(relayState({ ...base, form: 'project', connected: true, address: '' }, de).status, 'ok');
  assert.equal(relayState({ ...base, form: 'instance', connected: false, address: '' }, de).status, 'fail');
});

test('the badge of an own relay without an address says only that there is no connection', () => {
  const state = relayState({ form: 'own', grouped: true, connected: true, address: '' }, de);
  assert.deepEqual({ tone: state.tone, word: state.word }, { tone: 'fail', word: 'Keine Verbindung' });
});

test('the address field says why the app refused the address, or that there is none yet', () => {
  assert.equal(relayAddressError('', undefined, de), 'Adresse fehlt');
  assert.equal(relayAddressError('  ', undefined, de), 'Adresse fehlt');
  assert.equal(relayAddressError('relay.beispiel.de:8760', undefined, de), undefined);
  assert.equal(relayAddressError('relay', 'Kein Port', de), 'Kein Port');
});

test('without a group nothing is dialled, so the state says so', () => {
  assert.deepEqual(relayState({ form: 'project', grouped: false, connected: false }, en), { status: 'ungrouped', tone: 'neutral', word: 'No group yet' });
});

test('the sentence under the picture says who carries the messages, with the own relay by its host', () => {
  const said = (form: 'project' | 'own' | 'instance', status: 'ok' | 'fail' | 'unset' | 'checking' | 'ungrouped', address = '') => relaySaid(form, status, address, de);
  assert.equal(said('project', 'ok'), 'Deine Instanzen erreichen einander über ParleyPort.');
  assert.equal(said('own', 'ok', 'relay.beispiel.de:8760'), 'Deine Instanzen erreichen einander über dein ParleyPort unter relay.beispiel.de:8760.');
  assert.equal(said('own', 'ok', 'wss://relay.beispiel.de/connect'), 'Deine Instanzen erreichen einander über dein ParleyPort unter relay.beispiel.de.');
  assert.equal(said('instance', 'ok'), 'Deine Instanzen erreichen einander über diese Instanz.');
  assert.equal(said('project', 'fail'), 'ParleyPort antwortet gerade nicht.');
  assert.equal(said('own', 'fail', 'relay.beispiel.de:8760'), 'Dein ParleyPort unter relay.beispiel.de:8760 antwortet nicht.');
  assert.equal(said('instance', 'fail'), 'Die anderen Instanzen erreichen diese hier nicht.');
  assert.equal(said('own', 'unset'), 'Trag die Adresse deines ParleyPort ein.');
  assert.equal(said('project', 'checking'), 'Die Verbindung wird geprüft.');
  assert.equal(said('project', 'ungrouped'), '');
});

test("today's count names what went through the relay, with a meter only against a daily limit", () => {
  assert.deepEqual(relayCounter({ used: 340_000_000, daily: 2_000_000_000 }, de, 'de'), { text: 'Heute übertragen: 340 MB von 2 GB', value: 0.17 });
  assert.deepEqual(relayCounter({ used: 1_200_000_000 }, de, 'de'), { text: 'Heute übertragen: 1,2 GB' });
  assert.deepEqual(relayCounter({ used: 860_000_000, daily: 0 }, de, 'de'), { text: 'Heute übertragen: 860 MB' });
  assert.equal(relayCounter({ used: 3, daily: 2 }, en, 'en').value, 1);
});

test('the use is written in its own unit and the limit in its own', () => {
  assert.equal(relayUsageLine({ used: 800_000_000, daily: 2_000_000_000 }, en, 'en'), 'Transferred today: 800 MB of 2 GB');
  assert.equal(relayUsageLine({ used: 1_500_000_000, daily: 2_000_000_000 }, en, 'en'), 'Transferred today: 1.5 GB of 2 GB');
  assert.equal(relayUsageLine({ used: 0, daily: 2_000_000_000 }, en, 'en'), 'Transferred today: 0 B of 2 GB');
  assert.equal(relayUsageLine({ used: 45_000_000 }, en, 'en'), 'Transferred today: 45 MB');
});

test('the window is titled after the chosen way', () => {
  assert.equal(relayWindowTitle('project', de), 'Alles zum Relay des Projekts');
  assert.equal(relayWindowTitle('own', de), 'Alles zum selbstgehosteten Relay');
  assert.equal(relayWindowTitle('instance', de), 'Alles zum Relay dieser Instanz');
});

test('the window names the ways a file takes for each way of the relay, the relay last', () => {
  const lan = 'Im selben Netz gehen sie direkt von Instanz zu Instanz.';
  const relay = 'Klappt beides nicht, trägt das Relay, das du hier wählst, die Dateien selbst.';
  assert.deepEqual(relayRoutes('project', de), [
    lan,
    'In verschiedenen Netzen gehen sie über Yggdrasil, ein verschlüsseltes Netz zwischen deinen Instanzen. Am Anfang läuft das über den Knoten des Relays, danach möglichst auf einem direkten Weg ohne Relay. Solange es über den Knoten des Relays läuft, zählt es auf das Limit des Relays.',
    relay,
  ]);
  assert.deepEqual(relayRoutes('own', de), [
    lan,
    'In verschiedenen Netzen gehen sie über Yggdrasil, ein verschlüsseltes Netz zwischen deinen Instanzen. Das läuft über den Knoten deines ParleyPort. Einen direkten Weg daran vorbei finden sie, wenn dein ParleyPort auch über UDP erreichbar ist.',
    relay,
  ]);
  assert.deepEqual(relayRoutes('instance', de), [
    lan,
    'In verschiedenen Netzen gehen sie über Yggdrasil, ein verschlüsseltes Netz zwischen deinen Instanzen. Das läuft über den Knoten der Instanz, die das Relay ist.',
    relay,
  ]);
});

test('the setup steps follow the way, and the own way carries the docker command on its first step', () => {
  assert.deepEqual(relaySetupSteps('project', de), [{ text: 'Du musst nichts einrichten. Deine Instanzen nutzen das Relay des Projekts von selbst.' }]);
  assert.deepEqual(relaySetupSteps('own', de), [
    { text: 'Installier ParleyPort aus dem App-Store deines Servers, etwa bei Unraid oder MOS, oder starte es mit Docker:', command: true },
    { text: 'Mach den Container von außen erreichbar, über eine Portfreigabe für 8760 oder deinen Reverse Proxy. Für direkte Wege zwischen deinen Instanzen gib auch UDP frei: den Port, den deine Instanzen wählen (443 bei einer https-Adresse), weiter an 8760/udp.' },
    { text: 'Trag seine Adresse in der Karte unter „Adresse deines ParleyPort“ ein.' },
  ]);
  assert.deepEqual(relaySetupSteps('instance', de).map((s) => s.text), [
    'Mach diese Instanz von außen erreichbar.',
    'Das Relay läuft unter /relay/connect an ihrer Adresse, hinter demselben Reverse Proxy und Zertifikat. Reich diesen Pfad in deinem Reverse Proxy an die Instanz weiter.',
    'Mehr ist nicht zu tun. Die anderen Instanzen der Gruppe wechseln von selbst hierher.',
  ]);
  assert.equal(RELAY_RUN_COMMAND, 'docker run -d --name parleyport -p 8760:8760 -p 8760:8760/udp junkerderprovinz/parleyport:latest');
});

test('the step that points at the address field names the field as the card does', () => {
  assert.equal(relaySetupSteps('own', { ...en, address: 'Relay address' })[2]!.text, 'Enter its address on the card under “Relay address”.');
});

test('what the relay sees and what it does not see are lists of their own', () => {
  assert.deepEqual(relaySees(de), ['Für welche Instanz eine Nachricht ist', 'Wie groß sie ist und wann sie kommt', 'Die IP-Adressen deiner Instanzen']);
  assert.deepEqual(relayHidden(de), ['Was deine Instanzen einander schicken', 'Deine Dateien', 'Deine zwölf Wörter']);
  assert.doesNotMatch(relaySees(de).join(' '), /verschlüsselt/);
});

test('what to check follows the way', () => {
  assert.deepEqual(relayChecks('project', de), ['Kommt sie ins Internet? Sie braucht ausgehend HTTPS über Port 443.', 'Sperrt eine Firewall oder ein DNS-Filter die Adresse von ParleyPort?']);
  assert.deepEqual(relayChecks('own', de), ['Kommt sie ins Internet? Sie braucht ausgehend HTTPS über Port 443.', 'Läuft dein ParleyPort, und stimmt seine Adresse?', 'Sperrt eine Firewall oder ein DNS-Filter die Adresse?']);
  assert.deepEqual(relayChecks('instance', de), ['Ist diese Instanz von außen erreichbar?', 'Reicht dein Reverse Proxy /relay/connect an sie weiter?', 'Sperrt eine Firewall die Instanzen der anderen aus?']);
});

test('both ParleyPort ways head their box with its logo and this instance with its glyph', () => {
  assert.match(relayWayMark('project'), /^<svg [^>]*width="30"[^>]*aria-hidden="true"/);
  assert.equal(relayWayMark('own'), relayWayMark('project'));
  assert.equal(relayWayMark('instance'), relayGlyph('instance'));
  assert.equal(relayWayMark('instance', 'data:image/png;base64,AA"'), '<img src="data:image/png;base64,AA&quot;" width="36" height="36" alt="" draggable="false">');
  assert.equal(relayWayMark('own', 'logo.svg'), relayWayMark('own'));
});

test('every glyph is its own drawing and hidden from a screen reader', () => {
  const names = ['project', 'own', 'instance', 'lock', 'eye', 'eyeOff', 'tick', 'settings', 'info', 'check'] as const;
  const drawn = names.map((n) => relayGlyph(n));
  for (const [i, svg] of drawn.entries()) assert.match(svg, /^<svg viewBox="0 0 16 16"[^>]*aria-hidden="true"/, names[i]);
  assert.equal(new Set(drawn).size, names.length);
});

test('an address without TLS is told apart', () => {
  assert.ok(relayPlaintext('ws://192.168.1.5:8080'));
  assert.ok(relayPlaintext(' http://relay.lan '));
  assert.ok(!relayPlaintext('wss://relay.example.org'));
  assert.ok(!relayPlaintext('relay.example.org:8760'));
});

test('the ways the members take stand as badges, each once and in the order an instance tries them', () => {
  const t = en;
  assert.deepEqual(relayViaBadges(['relay', 'lan', 'relay'], t), [
    { route: 'lan', tone: 'ok', word: 'Direct on the same network' },
    { route: 'relay', tone: 'warn', word: 'Via the relay' },
  ]);
  assert.deepEqual(relayViaBadges(['yggdrasil'], t), [{ route: 'yggdrasil', tone: 'active', word: 'Direct via Yggdrasil' }]);
  assert.deepEqual(relayViaBadges([], t), []);
});

test('a relay with a daily limit counts today against it while a member goes through it or nobody is reached yet', () => {
  const usage = { used: 340e6, daily: 2e9 };
  const line = 'Transferred today: 340 MB of 2 GB';
  assert.deepEqual(relayLimitLine('project', ['lan', 'relay'], usage, en, 'en'), { text: line, value: 0.17 });
  assert.deepEqual(relayLimitLine('project', [], usage, en, 'en'), { text: line, value: 0.17 });
  assert.deepEqual(relayLimitLine('project', ['relay'], { used: 45e6 }, en, 'en'), { text: 'Transferred today: 45 MB' });
});

test('a self-hosted relay whose owner set a daily limit counts today against it', () => {
  const usage = { used: 340e6, daily: 1e9 };
  assert.deepEqual(relayLimitLine('own', ['relay'], usage, en, 'en'), { text: 'Transferred today: 340 MB of 1 GB', value: 0.34 });
  assert.deepEqual(relayLimitLine('own', [], usage, en, 'en'), { text: 'Transferred today: 340 MB of 1 GB', value: 0.34 });
  assert.deepEqual(relayLimitLine('own', ['lan'], usage, en, 'en'), { text: en.noLimitLan });
});

test('ParleyPort without usage says nothing about a limit', () => {
  assert.deepEqual(relayLimitLine('project', ['relay'], undefined, en, 'en'), { text: '' });
  assert.deepEqual(relayLimitLine('project', [], undefined, en, 'en'), { text: '' });
});

test('without a member on the relay, or on a relay without a limit, the line says there is no data limit and why', () => {
  const usage = { used: 340e6, daily: 2e9 };
  assert.deepEqual(relayLimitLine('project', ['lan'], usage, de, 'de'), { text: 'Kein Datenlimit, deine Instanzen erreichen einander direkt im selben Netz.' });
  assert.deepEqual(relayLimitLine('project', ['lan', 'yggdrasil'], usage, de, 'de'), { text: 'Kein Datenlimit, deine Instanzen erreichen einander direkt über Yggdrasil.' });
  assert.deepEqual(relayLimitLine('own', ['relay'], { used: 5 }, de, 'de'), { text: 'Kein Datenlimit, dein eigenes Relay hat keine Grenze.' });
  assert.deepEqual(relayLimitLine('instance', [], undefined, de, 'de'), { text: 'Kein Datenlimit, dein eigenes Relay hat keine Grenze.' });
});

test('members that reach each other without a relay have no limit whatever relay the app follows', () => {
  for (const form of ['project', 'own', 'instance'] as const) {
    for (const usage of [{ used: 340e6, daily: 2e9 }, undefined]) {
      assert.deepEqual(relayLimitLine(form, ['lan'], usage, de, 'de'), { text: 'Kein Datenlimit, deine Instanzen erreichen einander direkt im selben Netz.' });
      assert.deepEqual(relayLimitLine(form, ['yggdrasil', 'lan'], usage, de, 'de'), { text: 'Kein Datenlimit, deine Instanzen erreichen einander direkt über Yggdrasil.' });
    }
  }
});

test('the warning about an address without TLS is dismissed for that address only', () => {
  assert.equal(relayPlaintextNoticeKey(' ws://192.168.1.5:8080 '), 'relay-plaintext-ws://192.168.1.5:8080');
  assert.notEqual(relayPlaintextNoticeKey('ws://192.168.1.5:8080'), relayPlaintextNoticeKey('ws://192.168.1.6:8080'));
});

test('the host of an address, typed with a scheme or without', () => {
  assert.equal(relayHost('wss://relay.example.org/ws'), 'relay.example.org');
  assert.equal(relayHost('relay.beispiel.de:8760/connect'), 'relay.beispiel.de:8760');
  assert.equal(relayHost('192.168.1.5:8760'), '192.168.1.5:8760');
  assert.equal(relayHost('not a url'), 'not a url');
});

test('the instance way is this instance serving the relay', () => {
  assert.equal(relayFormOf({ mode: 'project', serve: false }), 'project');
  assert.equal(relayFormOf({ mode: 'own', serve: false }), 'own');
  assert.equal(relayFormOf({ mode: 'project', serve: true }), 'instance');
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
});

test('both ParleyPort ways show ParleyPort in the middle, the own one tagged self-hosted', () => {
  for (const form of ['project', 'own'] as const) {
    const svg = relayRouteSvg(form, en);
    assert.match(svg, /<g class="glim-relay-hop" data-relay-node="relay"><svg /, form);
    assert.match(svg, />ParleyPort<\/text>/, form);
  }
  assert.doesNotMatch(relayRouteSvg('project', en), /glim-relay-pill/);
  assert.match(relayRouteSvg('own', de), /<text class="glim-relay-pill-text"[^>]*>selbstgehostet<\/text>/);
  assert.doesNotMatch(relayRouteSvg('instance', en), /ParleyPort/);
  assert.match(relayRouteSvg('instance', en), /glim-relay-home/);
});

test('an app that follows the relay of another instance shows that instance as the relay', () => {
  const svg = relayRouteSvg('project', en, 'ArrowLoop', undefined, true);
  assert.doesNotMatch(svg, /ParleyPort/);
  assert.match(svg, /<g data-part="there" class="glim-art-l3"><g class="glim-relay-hop glim-relay-home"><g data-relay-node="there">.*?<g transform="translate\(300 114\)"><rect class="glim-relay-pill"/);
  assert.match(svg, /<g data-part="here" class="glim-art-l2"><g data-relay-node="here">/);
});

test('while it follows, both ParleyPort ways say whose relay it is', () => {
  for (const form of ['project', 'own'] as const) {
    const { form: shown, text, followed } = relayShown(form, en, 'Cellar');
    assert.equal(followed, true);
    assert.equal(relaySaid(shown, 'ok', 'relay.lan', text), 'Your instances reach each other through your instance Cellar.');
    assert.equal(relayWindowTitle(shown, text), 'All about the relay of Cellar');
    assert.equal(relayWayTitle(shown, text), 'Cellar');
    assert.deepEqual(relayWayLines(shown, text), ['Your instance Cellar serves your group as its relay. The others switch to it on their own.']);
    assert.deepEqual(relaySetupSteps(shown, text), [{ text: 'There is nothing to set up. Your instance Cellar serves the group as its relay, and this one switches to it on its own.' }]);
    assert.ok(relayRoutes(shown, text).includes(en.routeYggdrasilInstance));
    assert.ok(relayChecks(shown, text).includes('Does a firewall or DNS filter block the address of Cellar?'));
  }
});

test('an instance that serves the relay itself, or follows nobody, shows its own way', () => {
  const served = relayShown('instance', en, 'Cellar', 'https://loop.example.org');
  assert.deepEqual(served, { form: 'instance', text: en, followed: false, way: { form: 'instance', text: en } });
  assert.deepEqual(relayShown('own', en), { form: 'own', text: en, followed: false, way: { form: 'own', text: en } });
});

test('an instance without its address from outside is no relay yet, so the card shows the relay the group is on', () => {
  for (const address of ['', '  ']) {
    const { form, text, followed, way } = relayShown('instance', en, undefined, address);
    assert.equal(followed, false);
    assert.equal(relaySaid(form, 'ok', '', text), 'Your instances reach each other through ParleyPort.');
    assert.equal(relayWindowTitle(way.form, way.text), "All about this instance's relay");
    assert.deepEqual(relayWayLines(way.form, way.text), [en.serveUnset]);
    assert.equal(relaySetupSteps(way.form, way.text).at(-1)!.text, en.serveUnset);
  }
  const { form, text } = relayShown('instance', en, 'Cellar', '');
  assert.equal(relaySaid(form, 'ok', '', text), 'Your instances reach each other through your instance Cellar.');
});

test('an app that takes no address for the instance way serves as soon as the way is picked', () => {
  assert.equal(relayShown('instance', en).form, 'instance');
});

test('the address field belongs to the own way, and to the instance way where the app takes an address for it', () => {
  const given = { address: 'relay.lan', serveAddress: 'http://nas.example.org' };
  assert.equal(relayAddressField('project', given, en, 'ArrowLoop'), undefined);
  assert.equal(relayAddressField('instance', { address: 'relay.lan' }, en, 'ArrowLoop'), undefined);
  assert.deepEqual(relayAddressField('own', given, en, 'ArrowLoop'), { label: 'Address of your ParleyPort', value: 'relay.lan', example: 'relay.example.org:8760', note: undefined });
  assert.deepEqual(relayAddressField('instance', given, en, 'ArrowLoop'), {
    label: 'Address of this instance from outside',
    value: 'http://nas.example.org',
    example: 'https://arrowloop.example.org',
    note: undefined,
  });
});

test('the address field says why its own address was refused, or that it is missing', () => {
  const given = { address: '', addressError: 'own refused', serveAddress: '', serveAddressError: undefined };
  assert.equal(relayAddressField('own', given, en, 'ArrowLoop')!.note, 'own refused');
  assert.equal(relayAddressField('instance', given, en, 'ArrowLoop')!.note, 'Address missing');
  assert.equal(relayAddressField('instance', { ...given, serveAddressError: 'refused' }, en, 'ArrowLoop')!.note, 'refused');
});

test('the letters travel only while the picture moves and rest where it stands still', () => {
  const svg = relayRouteSvg('project', en);
  assert.equal(svg.match(/class="glim-relay-letter /g)?.length, 4);
  assert.equal(svg.match(/class="glim-relay-parked"/g)?.length, 2);
});

test('the route picture comes together like every picture, the networks at the back and the letters nearest', () => {
  for (const form of RELAY_FORMS) {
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

test('the card puts the picture and the choice side by side only where the card is wide', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(css, /@container glim-relay \(width >= 52rem\) \{\s*\.glim-relay-layout \{[^}]*grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\)/);
  assert.match(css, /@container glim-relay \(width < 26rem\) \{[^@]*\.glim-relay-ways \.glim-relay-glyph \{ display: none; \}/);
});

test('the window is as wide as 64rem allows and as tall as the screen, its body scrolling only past that', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(css, /\.glim-modal-card\.glim-relay-window \{[^}]*width: min\(64rem, calc\(100vw - 2rem\)\)[^}]*max-height: min\(calc\(100dvh - 2rem\), 100%\)/);
});
