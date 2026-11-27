import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hueVars } from '../src/appearance.ts';
import { opensInApp, settingsNavView } from '../src/settingsNav.ts';

const GROUPS = [
  { title: 'App', items: [{ id: 'general' }, { id: 'look' }] },
  { title: 'About', items: [{ id: 'info' }] },
];

test('a settings row is a rail row, so it takes the chosen look of the rail', () => {
  const row = settingsNavView(GROUPS, 'look').groups[0]!.rows[1]!;
  assert.equal(row.active, true);
  assert.match(row.className, /\bglim-nav-row\b/);
  assert.match(row.className, /\bglim-active\b/);
});

test('only the chosen page is marked', () => {
  const rows = settingsNavView(GROUPS, 'look').groups.flatMap((g) => g.rows);
  assert.deepEqual(rows.filter((r) => r.active).map((r) => r.item.id), ['look']);
  assert.equal(rows.filter((r) => /glim-active/.test(r.className)).length, 1);
});

test('the rainbow positions run on across the groups', () => {
  const rows = settingsNavView(GROUPS, null).groups.flatMap((g) => g.rows);
  assert.deepEqual(rows.map((r) => r.style), [hueVars(0), hueVars(1), hueVars(2)]);
});

test('without a chosen page the list itself is showing', () => {
  assert.equal(settingsNavView(GROUPS, null).root, true);
  assert.equal(settingsNavView(GROUPS, undefined).root, true);
  assert.equal(settingsNavView(GROUPS, 'info').root, false);
});

test('a group keeps its title', () => {
  assert.deepEqual(settingsNavView(GROUPS, null).groups.map((g) => g.title), ['App', 'About']);
});

test('a modified or middle click is left to the browser', () => {
  const click = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
  assert.equal(opensInApp(click), true);
  assert.equal(opensInApp({ ...click, ctrlKey: true }), false);
  assert.equal(opensInApp({ ...click, metaKey: true }), false);
  assert.equal(opensInApp({ ...click, shiftKey: true }), false);
  assert.equal(opensInApp({ ...click, button: 1 }), false);
});
