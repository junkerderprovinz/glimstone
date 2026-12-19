import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RATE_FIELD_TEXT, rateShown, rateStep, rateTyped } from '../src/rateField.ts';
import { formatRate } from '../src/fileUpload.ts';
import { COMPONENT_LANGUAGES, componentText } from '../src/componentTexts.ts';

test('a rate under a megabyte reads in kB/s, and from one megabyte on in MB/s', () => {
  assert.deepEqual(rateShown(500), { amount: '500', unit: 'kb' });
  assert.deepEqual(rateShown(1024), { amount: '1', unit: 'mb' });
  assert.deepEqual(rateShown(1536), { amount: '1.5', unit: 'mb' });
  assert.deepEqual(rateShown(1100), { amount: '1.07', unit: 'mb' });
});

test('no limit shows an empty field', () => {
  assert.deepEqual(rateShown(0), { amount: '', unit: 'kb' });
});

test('stepping up climbs through kB/s and turns into MB/s after 950', () => {
  const up: number[] = [];
  for (let kb = 0; up.length < 32; up.push(kb)) kb = rateStep(kb, 1);
  assert.deepEqual(up.slice(0, 12), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200]);
  assert.equal(up[26], 950);
  assert.equal(up[27], 1024);
  assert.equal(up[28], 1536);
});

test('stepping down from a megabyte goes back to kB/s and ends at no limit', () => {
  assert.equal(rateStep(1024, -1), 950);
  assert.equal(rateStep(1536, -1), 1024);
  assert.equal(rateStep(100, -1), 90);
  assert.equal(rateStep(10, -1), 0);
  assert.equal(rateStep(0, -1), 0);
});

test('a rate between two marks steps to the nearest one in that direction', () => {
  assert.equal(rateStep(105, 1), 150);
  assert.equal(rateStep(105, -1), 100);
  assert.equal(rateStep(1000, 1), 1024);
  assert.equal(rateStep(1000, -1), 950);
  assert.equal(rateStep(10 * 1024, 1), 11 * 1024);
  assert.equal(rateStep(10 * 1024, -1), 9.5 * 1024);
  assert.equal(rateStep(100 * 1024, 1), 110 * 1024);
});

test('a typed amount counts in the unit the field shows', () => {
  assert.equal(rateTyped('750', 'kb'), 750);
  assert.equal(rateTyped('1.5', 'mb'), 1536);
  assert.equal(rateTyped('1,5', 'mb'), 1536);
  assert.equal(rateTyped('', 'mb'), 0);
  assert.equal(rateTyped('0', 'kb'), 0);
  assert.equal(rateTyped('-3', 'kb'), null);
  assert.equal(rateTyped('fast', 'kb'), null);
});

test('the field speaks the language it is given', () => {
  assert.equal(RATE_FIELD_TEXT.kb, 'kB/s');
  assert.equal(componentText('de').rateField.none, 'Kein Limit');
  assert.equal(componentText('fr').rateField.kb, 'ko/s');
});

const unitOf = (lang: string, unit: string) =>
  new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'short' })
    .formatToParts(1.5)
    .filter((p) => p.type === 'unit')
    .map((p) => p.value)
    .join('');

test('the field writes its units as a size is written in that language, per second', () => {
  for (const lang of COMPONENT_LANGUAGES) {
    const { kb, mb } = componentText(lang).rateField;
    assert.equal(kb, `${unitOf(lang, 'kilobyte')}/s`, lang);
    assert.equal(mb, `${unitOf(lang, 'megabyte')}/s`, lang);
  }
});

test('a speed takes the largest unit that keeps it at one or more, in steps of 1024', () => {
  assert.equal(formatRate(512, 'en'), '512 byte/s');
  assert.equal(formatRate(2_458, 'en'), '2.4 kB/s');
  assert.equal(formatRate(16_043_213, 'en'), '15.3 MB/s');
  assert.equal(formatRate(245.6 * 1024 ** 2, 'en'), '246 MB/s');
});

test('a speed is written in the language of the page', () => {
  assert.equal(formatRate(2_458, 'de'), '2,4 kB/s');
  assert.equal(formatRate(2_458, 'fr'), '2,4\u202fko/s');
});
