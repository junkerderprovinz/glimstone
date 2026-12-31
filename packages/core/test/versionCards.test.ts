import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENT_LANGUAGES, componentText } from '../src/componentTexts.ts';
import {
  VERSION_CARD_TEXT as T,
  autoSwitch,
  designRow,
  COMPONENTS_CARD_TEXT,
  checkButton,
  componentRows,
  numberLink,
  timeAgo,
  updateAction,
  updateLine,
  whatsNewLabel,
  withApp,
  type ComponentRow,
} from '../src/versionCards.ts';

const now = new Date('2026-11-21T12:00:00Z');

test('a current app says so, and when it last looked', () => {
  const at = new Date(now.getTime() - 3 * 60_000);
  assert.deepEqual(updateLine({ kind: 'current', checkedAt: at }, T, now), { line: 'Up to date', tone: 'ok', note: 'Last checked 3 minutes ago' });
});

test('an app that has not looked yet says so instead of claiming to be up to date', () => {
  assert.deepEqual(updateLine({ kind: 'unchecked' }, T), { line: 'Not checked yet', tone: 'neutral' });
  assert.deepEqual(updateLine({ kind: 'current' }, T, now), { line: 'Not checked yet', tone: 'neutral' });
  assert.deepEqual(checkButton('install', { kind: 'unchecked' }), { busy: false });
  assert.equal(updateAction('install', { kind: 'unchecked' }, T), null);
  assert.equal(componentText('de').versionCard.unchecked, 'Noch nicht geprüft');
});

test('each state has its own line and tone', () => {
  assert.equal(updateLine({ kind: 'checking' }, T).tone, 'neutral');
  assert.deepEqual(updateLine({ kind: 'available', version: '2.10.0' }, T), { line: 'Update to 2.10.0 available', tone: 'warn' });
  assert.equal(updateLine({ kind: 'downloading', percent: 42 }, T).line, 'Downloading … 42%');
  assert.deepEqual(updateLine({ kind: 'ready', version: '1.4.0' }, T), { line: '1.4.0 is ready', tone: 'ok' });
  assert.deepEqual(updateLine({ kind: 'failed', reason: 'GitHub cannot be reached.' }, T), { line: 'Check failed', tone: 'fail', note: 'GitHub cannot be reached.' });
  assert.equal(updateLine({ kind: 'store', store: 'F-Droid' }, T).line, 'Updates come through F-Droid.');
  assert.equal(updateLine({ kind: 'store', store: 'Google Play' }, T).line, 'Updates come through Google Play.');
});

test('a phone app names the store it came from, or none, or the release page for a downloaded file', () => {
  assert.equal(updateLine({ kind: 'store' }, T).line, 'Updates come through the store you got the app from.');
  assert.deepEqual(updateLine({ kind: 'direct' }, T), { line: 'New versions come as a download on the release page.', tone: 'neutral' });
  assert.equal(componentText('de').versionCard.anyStore, 'Updates kommen über den Store, aus dem du die App hast.');
  assert.equal(checkButton('store', { kind: 'direct' }), null);
});

test('the one action follows the route and appears only once there is a new version', () => {
  const found = { kind: 'available', version: '2.0.0' } as const;
  assert.equal(updateAction('install', found, T)?.label, 'Update now');
  assert.equal(updateAction('guide', found, T)?.kind, 'guide');
  assert.equal(updateAction('plugins', found, T)?.label, 'Update in the Plugins tab');
  assert.equal(updateAction('store', found, T), null);
  assert.equal(updateAction('install', { kind: 'current' }, T), null);
  assert.equal(updateAction('install', { kind: 'failed' }, T), null);
});

test('a downloaded version asks for a restart, but only where the app installs it', () => {
  assert.deepEqual(updateAction('install', { kind: 'ready', version: '1.4.0' }, T), { kind: 'restart', label: 'Restart for 1.4.0', labelKey: 'version.restart' });
  assert.equal(updateAction('guide', { kind: 'ready', version: '1.4.0' }, T), null);
});

test('the check is offered while there is something to look for, and never once a new version is found', () => {
  assert.deepEqual(checkButton('install', { kind: 'current' }), { busy: false });
  assert.deepEqual(checkButton('guide', { kind: 'failed' }), { busy: false });
  assert.deepEqual(checkButton('plugins', { kind: 'checking' }), { busy: true });
  assert.equal(checkButton('install', { kind: 'available', version: '2.0.0' }), null);
  assert.equal(checkButton('install', { kind: 'downloading', percent: 10 }), null);
  assert.equal(checkButton('install', { kind: 'ready', version: '2.0.0' }), null);
  assert.equal(checkButton('store', { kind: 'store', store: 'F-Droid' }), null);
});

test('the one switch updates automatically where the app replaces itself, and is absent elsewhere', () => {
  assert.equal(autoSwitch('install', T)?.label, 'Update automatically');
  assert.equal(autoSwitch('guide', T), null);
  assert.equal(autoSwitch('plugins', T), null);
  assert.equal(autoSwitch('store', T), null);
});

test('an app that cannot replace itself shows the same switch refused, with its reason', () => {
  const why = 'A container cannot replace itself from inside.';
  assert.deepEqual(autoSwitch('guide', T, why), { label: 'Update automatically', hint: T.autoHint, refused: why });
});

test("what's new counts what is unseen and drops the count once nothing is", () => {
  assert.equal(whatsNewLabel(T, 5), "What's new · 5");
  assert.equal(whatsNewLabel(T, 0), "What's new");
  assert.equal(whatsNewLabel(componentText('fa').versionCard, 3), 'تازه‌ها · ۳');
});

test('a sentence takes the app name from the card, never from the table', () => {
  assert.equal(withApp(T.autoHint, 'Example'), 'Once a day Example looks for a new version and downloads it in the background. It starts the next time you open it, so running work notices nothing.');
});

test('the words come in the language with its own digits and relative time', () => {
  const de = componentText('de').versionCard;
  assert.equal(de.available('2.10.0'), 'Update auf 2.10.0 verfügbar');
  assert.equal(de.checked(new Date(now.getTime() - 2 * 3_600_000), now), 'Zuletzt geprüft vor 2 Stunden');
  assert.equal(de.downloading(42), 'Wird geladen … 42 %');
  assert.equal(componentText('de').componentsCard.title, 'Komponenten');
});

test('a time before now picks the largest unit that fits', () => {
  assert.equal(timeAgo(new Date(now.getTime() - 20_000), 'en', now), 'now');
  assert.equal(timeAgo(new Date(now.getTime() - 125 * 60_000), 'en', now), '2 hours ago');
  assert.equal(timeAgo(new Date(now.getTime() - 26 * 3_600_000), 'en', now), 'yesterday');
});

test('components stand as parts, programs by name, the installer, ParleyPort, and the design language last', () => {
  const rows: ComponentRow[] = [
    { name: 'Installer', version: '1.2.5', kind: 'installer' },
    { name: 'ParleyPort', version: '1.5.1' },
    { name: 'GlimStone', version: '4.8.1', kind: 'design' },
    { name: 'rclone', version: '1.75.2' },
    { name: 'Engine', version: '3.9.2', kind: 'part' },
    { name: '7-Zip', version: '26.01' },
    { name: 'MuPDF', version: '1.27.2', kind: 'tool' },
    { name: 'Server', version: '3.9.2', kind: 'part' },
    { name: 'ffmpeg', version: '9.0.2' },
  ];
  assert.deepEqual(componentRows(rows).map((r) => r.name), ['Engine', 'Server', '7-Zip', 'ffmpeg', 'MuPDF', 'rclone', 'Installer', 'ParleyPort', 'GlimStone']);
});

test('every number opens the newest release of its project, and an unreleased build links nowhere', () => {
  assert.deepEqual(numberLink({ name: 'App', version: 'v2.9.4', repoUrl: 'https://example.org/app' }), {
    shown: '2.9.4',
    released: true,
    href: 'https://example.org/app/releases/latest',
  });
  assert.equal(numberLink({ name: 'App', version: '2.9.4+branch.1a2b3c', repoUrl: 'https://example.org/app' }).href, 'https://example.org/app/releases/latest');
  assert.equal(numberLink({ name: 'App', version: 'dev', repoUrl: 'https://example.org/app' }).href, undefined);
  assert.equal(numberLink({ name: 'Tool', version: '1.0.0' }).href, undefined);
});

test('a release numbered without a patch part still links its project', () => {
  assert.deepEqual(numberLink({ name: 'Archiver', version: '26.01', repoUrl: 'https://example.org/archiver' }), {
    shown: '26.01',
    released: true,
    href: 'https://example.org/archiver/releases/latest',
  });
});

test('a project that publishes its releases elsewhere links that page', () => {
  assert.deepEqual(numberLink({ name: 'Tool', version: '9.0.2', releasePage: 'https://example.org/download' }), { shown: '9.0.2', released: true, href: 'https://example.org/download' });
});

test("a program's own numbering without a repository is shown as it comes, not as an unreleased build", () => {
  assert.deepEqual(numberLink({ name: 'Archiver', version: '26.01' }), { shown: '26.01', released: true });
  assert.deepEqual(numberLink({ name: 'Backend', version: '48637' }), { shown: '48637', released: true });
  assert.equal(numberLink({ name: 'App', version: 'dev', repoUrl: 'https://example.org/app' }).released, false);
});

test('the design language row carries the version of the package it comes from', async () => {
  const { GLIMSTONE_VERSION } = await import('../src/version.ts');
  assert.deepEqual(numberLink(designRow(COMPONENTS_CARD_TEXT)), { shown: GLIMSTONE_VERSION, released: true, href: 'https://github.com/junkerderprovinz/glimstone/releases/latest' });
  assert.equal(designRow(COMPONENTS_CARD_TEXT).kind, 'design');
  assert.equal(designRow(componentText('de').componentsCard).hint, 'Das Design-System, mit dem die Oberfläche gebaut ist.');
});

test('the design language row names no licence', () => {
  assert.equal('license' in designRow(COMPONENTS_CARD_TEXT), false);
});

test("GlimStone's own hints name the part and end as a sentence", () => {
  assert.equal(COMPONENTS_CARD_TEXT.design, 'The design system the interface is built with.');
  assert.equal(COMPONENTS_CARD_TEXT.installer, 'The installer that put the app on this computer.');
  assert.equal(componentText('de').componentsCard.design, 'Das Design-System, mit dem die Oberfläche gebaut ist.');
  for (const lang of COMPONENT_LANGUAGES) {
    const { design, installer } = componentText(lang).componentsCard;
    // Thai closes a sentence with no mark of its own, so there the length tells a sentence from a bare name.
    for (const hint of [design, installer]) assert.ok(lang === 'th' ? [...hint].length > 20 : /\p{P}$/u.test(hint), `${lang}: ${hint}`);
  }
});

test('every hint in the card ends as a sentence', () => {
  const hints = (rows: ComponentRow[]) => componentRows(rows).map((r) => r.hint);
  assert.deepEqual(hints([{ name: 'age', version: '1.4.0', hint: 'Encrypts the backups' }]), ['Encrypts the backups.']);
  assert.deepEqual(hints([{ name: 'rclone', version: '1.75.2', hint: 'Talks to cloud storage.' }]), ['Talks to cloud storage.']);
  assert.deepEqual(hints([{ name: 'Relay', version: '0.5.15', hint: 'Used for your own relay?' }]), ['Used for your own relay?']);
  assert.deepEqual(hints([{ name: 'GlimStone', version: '5.0.4', kind: 'design', hint: 'デザインシステム' }]), ['デザインシステム。']);
  assert.deepEqual(hints([{ name: 'GlimStone', version: '5.0.4', kind: 'design', hint: 'डिज़ाइन सिस्टम' }]), ['डिज़ाइन सिस्टम।']);
  assert.deepEqual(hints([{ name: 'GlimStone', version: '5.0.4', kind: 'design', hint: 'ระบบการออกแบบ' }]), ['ระบบการออกแบบ']);
  assert.deepEqual(hints([{ name: 'Engine', version: '3.9.2' }]), [undefined]);
  assert.equal(componentRows([designRow(componentText('de').componentsCard)])[0]?.hint, 'Das Design-System, mit dem die Oberfläche gebaut ist.');
});
