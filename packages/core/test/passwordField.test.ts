import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PASSWORD_FIELD_TEXT, passwordConfirmView } from '../src/passwordField.ts';
import { signInTextEn } from '../src/signIn.ts';

test('two empty fields say nothing and set nothing', () => {
  assert.deepEqual(passwordConfirmView('', ''), { mismatch: false, confirmed: false });
});

test('an empty second field is no complaint yet', () => {
  assert.deepEqual(passwordConfirmView('hunter22', ''), { mismatch: false, confirmed: false });
});

test('a repetition that differs is a mismatch and keeps the password from being set', () => {
  assert.deepEqual(passwordConfirmView('hunter22', 'hunter2'), { mismatch: true, confirmed: false });
  assert.deepEqual(passwordConfirmView('hunter22', 'Hunter22'), { mismatch: true, confirmed: false });
  assert.deepEqual(passwordConfirmView('', 'hunter22'), { mismatch: true, confirmed: false });
});

test('the same password twice may be set', () => {
  assert.deepEqual(passwordConfirmView('hunter22', 'hunter22'), { mismatch: false, confirmed: true });
});

test('an optional password may stay empty, as long as both fields are', () => {
  assert.deepEqual(passwordConfirmView('', '', true), { mismatch: false, confirmed: true });
  assert.deepEqual(passwordConfirmView('', 'hunter22', true), { mismatch: true, confirmed: false });
  assert.deepEqual(passwordConfirmView('hunter22', '', true), { mismatch: false, confirmed: false });
});

test("the sign-in card's reset form says what the field says", () => {
  const { confirmPassword, mismatch, show, hide } = signInTextEn;
  const { show: fieldShow, hide: fieldHide, confirm, mismatch: fieldMismatch } = PASSWORD_FIELD_TEXT;
  assert.deepEqual({ confirm: confirmPassword, mismatch, show, hide }, { confirm, mismatch: fieldMismatch, show: fieldShow, hide: fieldHide });
});
