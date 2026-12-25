import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sliderWidest } from '../src/slider.ts';

test('the value keeps room for its longest words across the whole range', () => {
  const format = (v: number) => (v === 2000 ? 'No limit' : `${v} GB`);
  assert.deepEqual(sliderWidest(10, 2000, 10, format), ['No limit', '1990 GB']);
});

test('a range too long to read through keeps room for its two ends', () => {
  assert.deepEqual(sliderWidest(0, 1_000_000, 1, (v) => String(v)), ['1000000', '0']);
});

test('words that come up twice are kept once', () => {
  assert.deepEqual(sliderWidest(0, 4, 1, () => 'Off'), ['Off']);
});
