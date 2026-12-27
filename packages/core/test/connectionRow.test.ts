import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONNECTION_STATE_TEXT, connectionButtons, connectionPlace, connectionStateBadge, connectionTestFace, connectionTile } from '../src/connectionRow.ts';
import type { ConfirmAsk } from '../src/confirmButton.ts';
import { componentText } from '../src/componentTexts.ts';

test('a brand stands on its own tile colour with its ink', () => {
  assert.deepEqual(connectionTile({ svg: '<svg/>', tile: '#192e45', ink: '#ffffff' }), {
    svg: '<svg/>',
    style: { '--tile': '#192e45', '--tile-ink': '#ffffff' },
  });
});

test('a brand whose layers do not survive one ink shows its lit drawing', () => {
  assert.equal(connectionTile({ svg: '<svg id="rest"/>', hover: '<svg id="lit"/>', tile: '#6d4aff', ink: '#ffffff' }).svg, '<svg id="lit"/>');
});

test("a wordmark says so, so the row can give it the tile's width", () => {
  assert.equal(connectionTile({ svg: '<svg/>', tile: '#fbc624', ink: '#161616', wordmark: true }).wordmark, true);
  assert.equal(connectionTile({ svg: '<svg/>', tile: '#fbc624', ink: '#161616' }).wordmark, undefined);
});

test('a mark without its colour pair and a glyph of the app stand on the accent', () => {
  assert.deepEqual(connectionTile({ svg: '<svg/>' }), { svg: '<svg/>', style: undefined });
  assert.deepEqual(connectionTile({ type: 'span' }), {});
  assert.deepEqual(connectionTile(undefined), {});
});

test('a test that has not run keeps the neutral button', () => {
  assert.deepEqual(connectionTestFace(undefined), { tone: 'neutral', outcome: undefined, shake: false });
  assert.deepEqual(connectionTestFace({}), { tone: 'neutral', outcome: undefined, shake: false });
});

test('a running test shows nothing of the last outcome', () => {
  assert.deepEqual(connectionTestFace({ busy: true, tone: 'danger', title: 'Not reached' }), { tone: 'neutral', outcome: undefined, shake: false });
});

test('a passed test turns the button green with a check', () => {
  assert.deepEqual(connectionTestFace({ tone: 'ok', title: 'Reached' }), { tone: 'ok', outcome: 'check', shake: false });
});

test('a failed test turns the button red with a cross and shakes it', () => {
  assert.deepEqual(connectionTestFace({ tone: 'danger', title: 'Not reached' }), { tone: 'danger', outcome: 'cross', shake: true });
});

const text = { test: 'Test', edit: 'Edit', remove: 'Remove' };
const run = () => {};
const mount = { id: 'mount', label: 'Mount', labelKey: 'mount', onClick: run };
const glyphs = { test: 'check', edit: 'pencil', remove: 'trash' };

test("the app's own actions stand first, then Test, Edit and Remove", () => {
  const ids = connectionButtons({ actions: [mount, { ...mount, id: 'eject' }], text, onTest: run, onEdit: run, onRemove: run }, glyphs).map((b) => b.id);
  assert.deepEqual(ids, ['mount', 'eject', 'test', 'edit', 'remove']);
});

test('a built-in button stands only where its handler is passed', () => {
  assert.deepEqual(connectionButtons({ text, onEdit: run }, glyphs).map((b) => b.id), ['edit']);
  assert.deepEqual(connectionButtons({ text }, glyphs), []);
});

test('the built-in buttons take their words from the text and their glyphs from the label keys', () => {
  const [testButton, edit] = connectionButtons({ text, labelKeys: { test: 'probe' }, onTest: run, onEdit: run }, glyphs);
  assert.deepEqual([testButton?.label, testButton?.labelKey, edit?.label, edit?.labelKey], ['Test', 'probe', 'Edit', 'edit']);
});

test('only the test button carries where the test stands', () => {
  const [testButton, edit] = connectionButtons({ text, test: { busy: true, title: 'Running' }, onTest: run, onEdit: run }, glyphs);
  assert.deepEqual([testButton?.busy, testButton?.title], [true, 'Running']);
  assert.deepEqual([edit?.busy, edit?.title], [undefined, undefined]);
});

test('each button runs its own handler', () => {
  const pressed: string[] = [];
  const buttons = connectionButtons({
    actions: [{ ...mount, onClick: () => pressed.push('mount') }],
    text,
    onTest: () => pressed.push('test'),
    onRemove: () => pressed.push('remove'),
  }, glyphs);
  for (const b of buttons) b.onClick();
  assert.deepEqual(pressed, ['mount', 'test', 'remove']);
});

test("Test, Edit and Remove wear the package's glyphs and an action of the app's its own", () => {
  const worn = connectionButtons({ actions: [{ ...mount, glyph: 'link' }], text, onTest: run, onEdit: run, onRemove: run }, glyphs).map((b) => b.glyph);
  assert.deepEqual(worn, ['link', 'check', 'pencil', 'trash']);
});

test('a state stands as a badge in its tone, in the words of the page', () => {
  assert.deepEqual(connectionStateBadge('ok', CONNECTION_STATE_TEXT), { tone: 'ok', label: 'Connected' });
  assert.deepEqual(connectionStateBadge('unchecked', CONNECTION_STATE_TEXT), { tone: 'neutral', label: 'Not checked' });
  assert.deepEqual(connectionStateBadge('fail', CONNECTION_STATE_TEXT), { tone: 'fail', label: 'Not connected' });
  assert.deepEqual(connectionStateBadge('warn', CONNECTION_STATE_TEXT), { tone: 'warn', label: 'Limited' });
  assert.equal(connectionStateBadge('ok', componentText('de').connectionRow)?.label, 'Verbunden');
});

test("an app's own words for a state win over the table", () => {
  assert.deepEqual(connectionStateBadge('warn', CONNECTION_STATE_TEXT, 'Only through the relay'), { tone: 'warn', label: 'Only through the relay' });
});

test('a row without a state has no state badge', () => {
  assert.equal(connectionStateBadge(undefined, CONNECTION_STATE_TEXT), undefined);
});

test('where a connection leads is its host, without the scheme and the path', () => {
  assert.equal(connectionPlace('https://cloud.example.org/remote.php/dav/files/maria'), 'cloud.example.org');
  assert.equal(connectionPlace('sftp://nas.local:2222/backups'), 'nas.local:2222');
  assert.equal(connectionPlace('10.234.78.7:9200'), '10.234.78.7:9200');
  assert.equal(connectionPlace('webdav.example.org/dav'), 'webdav.example.org');
  assert.equal(connectionPlace(''), '');
});

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function rule(selector: string): string {
  const at = CSS.indexOf(`${selector} {`);
  assert.ok(at >= 0, `no rule ${selector}`);
  return CSS.slice(at + selector.length + 2, CSS.indexOf('}', at));
}

test('rows in a list are one height with their content in the middle, so their tiles line up', () => {
  assert.match(rule('.glim-connection-list > .glim-connection'), /min-height: 7rem;/);
  assert.match(rule('.glim-connection-list > .glim-connection > .glim-connection-main'), /justify-content: center;/);
});

test('a warning badge lays its wash over the card as the others do', () => {
  assert.match(rule('.glim-connection-badges .glim-badge--warn'), /background: linear-gradient\(var\(--status-warn-bg\), var\(--status-warn-bg\)\) var\(--stone-surface\);/);
});

test('Remove asks with the verb remove unless the app names its own question', () => {
  const removeWith = (removeAsk?: ConfirmAsk) => connectionButtons({ text, onRemove: run, removeAsk, removeHint: 'photos loses its way out' }, glyphs)[0];
  assert.deepEqual(removeWith({}).ask, { verb: 'remove' });
  assert.deepEqual(removeWith({ question: 'Really unpair?' }).ask, { verb: 'remove', question: 'Really unpair?' });
  assert.equal(removeWith({}).title, 'photos loses its way out');
  assert.equal(removeWith(undefined).ask, undefined);
});
