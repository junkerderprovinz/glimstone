import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unitAmount } from '../src/unitField.ts';

const typed = (value: string, badInput = false) => ({ value, validity: { badInput } });

test('a whole number in range counts', () => {
  assert.equal(unitAmount(typed('5')), 5);
  assert.equal(unitAmount(typed('1'), 1, 60), 1);
  assert.equal(unitAmount(typed('60'), 1, 60), 60);
});

test('a fraction or a number outside the range does not count', () => {
  assert.equal(unitAmount(typed('1.5')), null);
  assert.equal(unitAmount(typed('-1')), null);
  assert.equal(unitAmount(typed('61'), 1, 60), null);
});

test('an emptied field is 0 only where 0 is allowed', () => {
  assert.equal(unitAmount(typed('')), 0);
  assert.equal(unitAmount(typed(''), 1), null);
});

test('letters do not pass for an emptied field', () => {
  assert.equal(unitAmount(typed('', true)), null);
});
