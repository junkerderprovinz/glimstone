import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { menuLevels, menuOpensSub, menuRowView, type MenuEntry } from '../src/menu.ts';

const TREE: MenuEntry<never>[] = [
  { label: 'Open' },
  '-',
  {
    label: 'Move to',
    sub: [
      { label: 'Inbox' },
      { label: 'Archive', sub: [{ label: '2025' }, '-', { label: '2026', sub: [{ label: 'January' }] }] },
      '-',
    ],
  },
  { label: 'Locked', disabled: true, sub: [{ label: 'Never' }] },
];

test('a row shows its detail before whatever stands at its end', () => {
  assert.equal(menuRowView({ label: 'Theme', detail: 'Dark' }).detail, true);
  assert.equal(menuRowView({ label: 'Theme', detail: 'Dark' }).end, null);
  assert.deepEqual(
    [menuRowView({ label: 'Sort', detail: 'By name', sub: [] }).detail, menuRowView({ label: 'Sort', detail: 'By name', sub: [] }).end],
    [true, 'submenu'],
  );
  assert.equal(menuRowView({ label: 'Open' }).detail, false);
});

test('an enabled row with entries opens a submenu, a disabled one does not', () => {
  assert.equal(menuOpensSub(TREE[2]), true);
  assert.equal(menuOpensSub(TREE[3]), false);
  assert.equal(menuOpensSub(TREE[0]), false);
  assert.equal(menuOpensSub('-'), false);
  assert.equal(menuOpensSub(undefined), false);
});

test('the open path gives one tidied list per level, as deep as it goes', () => {
  const levels = menuLevels(TREE, [2, 1, 2]);
  assert.deepEqual(
    levels.map((l) => l.map((e) => (e === '-' ? '-' : 'label' in e ? e.label : ''))),
    [['Open', '-', 'Move to', 'Locked'], ['Inbox', 'Archive'], ['2025', '-', '2026'], ['January']],
  );
});

test('the path stops at a row that opens nothing', () => {
  assert.equal(menuLevels(TREE, [0, 1]).length, 1);
  assert.equal(menuLevels(TREE, [2, 0, 5]).length, 2);
  assert.equal(menuLevels(TREE, [3]).length, 1);
});

test('a row that asks stays open on its first press and says so', () => {
  const view = menuRowView({ label: 'Delete', ask: { verb: 'delete' } });
  assert.equal(view.asks, true);
  assert.equal(menuRowView({ label: 'Rename' }).asks, false);
});

test('an asking row wears the danger hue the way an armed confirm button does', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = css.match(/\.glim-menu-item--asking[^{]*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(rule, /background-color:\s*var\(--status-fail-solid\)/);
});
