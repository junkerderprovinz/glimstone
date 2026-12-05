import { test } from 'node:test';
import assert from 'node:assert/strict';
import { componentText } from '../src/componentTexts.ts';
import { moveItem } from '../src/reorderList.ts';
import { LIST_GROUP_TEXT as T, dropIntoGroup, dropRows, groupOrder, groupRows, groupState, moveRows, placeRows } from '../src/listGroup.ts';

test('a group without items is empty', () => {
  assert.deepEqual(groupState([]), { state: 'empty', fine: 0, total: 0 });
});

test('a group counts its fine items against all of them', () => {
  assert.deepEqual(groupState(['fine', 'idle', 'fine']), { state: 'fine', fine: 2, total: 3 });
});

test('one running item makes the whole group run, ahead of a failure', () => {
  assert.deepEqual(groupState(['failed', 'running', 'fine']), { state: 'running', fine: 1, total: 3 });
});

test('one failed item makes the group not all fine', () => {
  assert.deepEqual(groupState(['fine', 'failed']), { state: 'failed', fine: 1, total: 2 });
});

test('the line under the name says how the items stand', () => {
  assert.equal(T.state({ state: 'empty', fine: 0, total: 0 }), 'Nothing here yet. Drag something below this heading.');
  assert.equal(T.state({ state: 'fine', fine: 2, total: 3 }), '2 of 3 fine');
  assert.equal(T.state({ state: 'running', fine: 1, total: 3 }), 'Running, 1 of 3 fine');
  assert.equal(T.state({ state: 'failed', fine: 1, total: 2 }), 'Not all fine: 1 of 2');
});

test('the fold button names the group and what a press does', () => {
  assert.equal(T.fold('Backup', false), 'Fold Backup');
  assert.equal(T.fold('Backup', true), 'Open Backup');
});

test('the group words come in every language', () => {
  const de = componentText('de').listGroup;
  assert.equal(de.fold('Sicherung', true), 'Sicherung aufklappen');
  assert.equal(de.state({ state: 'fine', fine: 2, total: 3 }), '2 von 3 in Ordnung');
});

test('the counts come in the digits of the language', () => {
  assert.match(componentText('fa').listGroup.state({ state: 'fine', fine: 2, total: 3 }), /۲.*۳|۳.*۲/);
});

const ITEMS = [
  { id: 'a' },
  { id: 'b', group: 'g1' },
  { id: 'c', group: 'g2' },
  { id: 'd', group: 'g1' },
  { id: 'e', group: 'gone' },
];
const GROUPS = [{ id: 'g1' }, { id: 'g2' }];

test('the rows put the items without a group first, then each group under its heading', () => {
  assert.deepEqual(groupRows(ITEMS, GROUPS, new Set()), [
    { kind: 'item', id: 'a' },
    { kind: 'item', id: 'e' },
    { kind: 'head', group: 'g1' },
    { kind: 'item', id: 'b' },
    { kind: 'item', id: 'd' },
    { kind: 'head', group: 'g2' },
    { kind: 'item', id: 'c' },
  ]);
});

test('a folded group shows its heading alone', () => {
  assert.deepEqual(groupRows(ITEMS, GROUPS, new Set(['g1'])).map((r) => (r.kind === 'head' ? `#${r.group}` : r.id)), ['a', 'e', '#g1', '#g2', 'c']);
});

test('after a drop every item belongs to the heading above it, and a folded group keeps its items', () => {
  const folded = new Set(['g1']);
  const rows = groupRows(ITEMS, GROUPS, folded);
  const moved = moveItem(rows, 0, 4);
  assert.deepEqual(placeRows(moved, ITEMS, GROUPS, folded), [
    { id: 'e', group: '' },
    { id: 'b', group: 'g1' },
    { id: 'd', group: 'g1' },
    { id: 'c', group: 'g2' },
    { id: 'a', group: 'g2' },
  ]);
});

test('an item let go on a heading goes to the top of that group', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set());
  const into = dropIntoGroup(rows, 'a', 'g2');
  assert.deepEqual(placeRows(into, ITEMS, GROUPS, new Set()).find((p) => p.id === 'a'), { id: 'a', group: 'g2' });
  assert.deepEqual(into.slice(4, 6), [{ kind: 'head', group: 'g2' }, { kind: 'item', id: 'a' }]);
});

test('an item let go on the heading of its own group stays where it is', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set());
  assert.deepEqual(dropIntoGroup(rows, 'd', 'g1'), rows);
});

test('the groups come in the order their headings stand', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set());
  const swapped = moveItem(rows, 5, 2);
  assert.deepEqual(groupOrder(swapped, GROUPS).map((g) => g.id), ['g2', 'g1']);
});

test('a heading carried to another place takes its items along', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set());
  const next = moveRows(rows, 5, 2, ITEMS, GROUPS, new Set());
  assert.deepEqual(next.groups.map((g) => g.id), ['g2', 'g1']);
  assert.deepEqual(next.places, [
    { id: 'a', group: '' },
    { id: 'e', group: '' },
    { id: 'c', group: 'g2' },
    { id: 'b', group: 'g1' },
    { id: 'd', group: 'g1' },
  ]);
});

test('an item carried below another heading joins that group', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set());
  const next = moveRows(rows, 0, 6, ITEMS, GROUPS, new Set());
  assert.deepEqual(next.groups, GROUPS);
  assert.deepEqual(next.places.find((p) => p.id === 'a'), { id: 'a', group: 'g2' });
});

test('an item let go on a heading lands on top of that group', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set(['g2']));
  const places = dropRows(rows, 0, 5, ITEMS, GROUPS, new Set(['g2']));
  assert.deepEqual(places.filter((p) => p.group === 'g2').map((p) => p.id), ['a', 'c']);
});

test('with a heading of their own the items without a group stand under it first', () => {
  assert.deepEqual(groupRows(ITEMS, GROUPS, new Set(), { loose: true }).map((r) => (r.kind === 'head' ? `#${r.group}` : r.id)), ['#', 'a', 'e', '#g1', 'b', 'd', '#g2', 'c']);
});

test('an item carried under the loose heading leaves its group', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set(), { loose: true });
  const next = moveRows(rows, 4, 1, ITEMS, GROUPS, new Set());
  assert.deepEqual(next.places.find((p) => p.id === 'b'), { id: 'b', group: '' });
});

test('a group carried elsewhere keeps the loose heading on top', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set(), { loose: true });
  const next = moveRows(rows, 6, 1, ITEMS, GROUPS, new Set());
  assert.deepEqual(next.groups.map((g) => g.id), ['g2', 'g1']);
  assert.deepEqual(next.places.map((p) => p.id), ['a', 'e', 'c', 'b', 'd']);
});

test('an item let go on the loose heading leaves its group', () => {
  const rows = groupRows(ITEMS, GROUPS, new Set(), { loose: true });
  const places = dropRows(rows, 7, 0, ITEMS, GROUPS, new Set());
  assert.deepEqual(places.find((p) => p.id === 'c'), { id: 'c', group: '' });
});
