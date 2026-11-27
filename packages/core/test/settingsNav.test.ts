import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hueVars } from '../src/appearance.ts';
import { moveItem, reorderStep } from '../src/reorderList.ts';
import { opensInApp, SETTINGS_NAV_TEXT, settingsNavOrder, settingsNavReordered, settingsNavTilesView, settingsNavView } from '../src/settingsNav.ts';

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

const ALL = ['general', 'look', 'info'];

test('with cards the pages are tiles of the selector in one column, and the chosen one is marked', () => {
  const tiles = settingsNavTilesView(GROUPS, 'look').tiles;
  assert.deepEqual(tiles.map((t) => t.item.id), ALL);
  assert.match(tiles[1]!.className, /\bglim-sel-tile\b/);
  assert.match(tiles[1]!.className, /\bglim-active\b/);
  assert.equal(tiles.filter((t) => t.active).length, 1);
});

test('the tiles follow the person\'s order, and the rainbow positions follow the tiles', () => {
  const tiles = settingsNavTilesView(GROUPS, null, ['info', 'general', 'look']).tiles;
  assert.deepEqual(tiles.map((t) => t.item.id), ['info', 'general', 'look']);
  assert.deepEqual(tiles.map((t) => t.style), [hueVars(0), hueVars(1), hueVars(2)]);
});

test('a page the stored order lacks goes in after the page before it, and an unknown id is dropped', () => {
  assert.deepEqual(settingsNavOrder(GROUPS, ['info', 'general']), ['info', 'general', 'look']);
  assert.deepEqual(settingsNavOrder(GROUPS, ['look', 'info']), ['general', 'look', 'info']);
  assert.deepEqual(settingsNavOrder(GROUPS, ['gone', 'info', 'look', 'info']), ['general', 'info', 'look']);
  assert.deepEqual(settingsNavOrder(GROUPS, null), ALL);
});

test('a reset is only worth offering once the order differs from the app\'s', () => {
  assert.equal(settingsNavReordered(GROUPS, null), false);
  assert.equal(settingsNavReordered(GROUPS, ALL), false);
  assert.equal(settingsNavReordered(GROUPS, ['look', 'general', 'info']), true);
});

test('Alt with the up or down arrow moves a tile, and nothing else does', () => {
  const key = (k: string, mods: Partial<{ altKey: boolean; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }> = {}) => ({ key: k, altKey: true, ctrlKey: false, metaKey: false, shiftKey: false, ...mods });
  assert.equal(reorderStep(key('ArrowUp')), -1);
  assert.equal(reorderStep(key('ArrowDown')), 1);
  assert.equal(reorderStep(key('ArrowUp', { altKey: false })), 0);
  assert.equal(reorderStep(key('ArrowUp', { shiftKey: true })), 0);
  assert.equal(reorderStep(key('ArrowLeft')), 0);
});

test('a moved item lands at its new place and the others close up', () => {
  assert.deepEqual(moveItem(ALL, 2, 0), ['info', 'general', 'look']);
  assert.deepEqual(moveItem(ALL, 0, 2), ['look', 'info', 'general']);
  assert.deepEqual(moveItem(ALL, 1, 1), ALL);
});

test('the words of a move name the page and its place in the language\'s digits', () => {
  assert.equal(SETTINGS_NAV_TEXT.moved('Look', 2, 9), 'Look, place 2 of 9');
  assert.equal(SETTINGS_NAV_TEXT.resetOrder, 'Reset tile order');
});
