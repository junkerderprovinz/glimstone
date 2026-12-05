import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIST_GROUP_REST_MS, armsByHold, takerUnder } from '../src/reorderList.ts';

test('a finger arms by holding, a mouse by moving unless the list asks it to hold too', () => {
  assert.equal(armsByHold('touch', false), true);
  assert.equal(armsByHold('pen', false), true);
  assert.equal(armsByHold('mouse', false), false);
  assert.equal(armsByHold('mouse', true), true);
});

const ROWS = [
  { top: 0, bottom: 40 },
  { top: 48, bottom: 88 },
  { top: 96, bottom: 136 },
];

test('the item under the pointer takes the held one where the list says it does', () => {
  const heads = (_held: number, over: number) => over === 1;
  assert.equal(takerUnder(60, ROWS, 0, heads), 1);
  assert.equal(takerUnder(100, ROWS, 0, heads), undefined);
  assert.equal(takerUnder(44, ROWS, 0, heads), undefined);
});

test('the held item never takes itself', () => {
  assert.equal(takerUnder(60, ROWS, 1, () => true), undefined);
});

test('a folded group opens after half a second', () => {
  assert.equal(LIST_GROUP_REST_MS, 500);
});
