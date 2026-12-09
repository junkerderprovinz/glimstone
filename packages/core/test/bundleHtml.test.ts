import assert from 'node:assert/strict';
import { test } from 'node:test';
import { htmlWrites } from '../../../scripts/check-bundle-html.mjs';

test('the bundle check finds every way of writing HTML from a string', () => {
  assert.equal(htmlWrites('a.innerHTML = b').length, 1);
  assert.equal(htmlWrites('a.outerHTML+=b').length, 1);
  assert.equal(htmlWrites('a.insertAdjacentHTML("beforeend", b)').length, 1);
  assert.equal(htmlWrites('document.write(b)').length, 1);
});

test('the bundle check leaves reads and comparisons alone', () => {
  assert.equal(htmlWrites('const x = a.innerHTML; if (a.innerHTML === b) {}').length, 0);
});
