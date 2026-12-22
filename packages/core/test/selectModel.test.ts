import { test } from 'node:test';
import assert from 'node:assert/strict';
import { endOption, selectPositioning } from '../src/selectModel.ts';

const all = [
  { value: 'off', label: 'Off', disabled: true },
  { value: 'day', label: 'Daily' },
  { value: 'week', label: 'Weekly' },
  { value: 'year', label: 'Yearly', disabled: true },
];

test('Home and End land on the first and last option that can be chosen', () => {
  assert.equal(endOption(all, 'Home'), 'day');
  assert.equal(endOption(all, 'End'), 'week');
});

test('any other key leaves the list to the machine', () => {
  assert.equal(endOption(all, 'ArrowDown'), undefined);
  assert.equal(endOption([], 'Home'), undefined);
});

test('the list of an inset trigger hangs from the end of the field around it', () => {
  const field = {} as HTMLElement;
  const trigger = { closest: () => ({ parentElement: field }) } as unknown as HTMLElement;
  const inset = selectPositioning('inset', () => trigger);
  assert.equal(inset.placement, 'bottom-end');
  assert.equal(inset.getAnchorElement?.(), field);
  assert.equal(selectPositioning('field', () => trigger).getAnchorElement, undefined);
});
