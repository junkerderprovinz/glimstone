import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RATE_FIELD_TEXT, rateShown, rateStep, rateTyped, rateUnitText } from '../src/rateField.ts';
import { formatRate } from '../src/fileUpload.ts';
import { COMPONENT_LANGUAGES, componentText } from '../src/componentTexts.ts';

test('a rate under a megabyte reads in KB/s, and from one megabyte on in MB/s', () => {
  assert.deepEqual(rateShown(500), { amount: '500', unit: 'kb' });
  assert.deepEqual(rateShown(1024), { amount: '1', unit: 'mb' });
  assert.deepEqual(rateShown(1536), { amount: '1.5', unit: 'mb' });
  assert.deepEqual(rateShown(1100), { amount: '1.07', unit: 'mb' });
});

test('no limit shows an empty field', () => {
  assert.deepEqual(rateShown(0), { amount: '', unit: 'kb' });
});

test('stepping up climbs through KB/s and turns into MB/s after 950', () => {
  const up: number[] = [];
  for (let kb = 0; up.length < 32; up.push(kb)) kb = rateStep(kb, 1);
  assert.deepEqual(up.slice(0, 12), [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200]);
  assert.equal(up[26], 950);
  assert.equal(up[27], 1024);
  assert.equal(up[28], 1536);
});

test('stepping down from a megabyte goes back to KB/s and ends at no limit', () => {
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
  assert.equal(RATE_FIELD_TEXT.kb, 'KB/s');
  assert.equal(componentText('de').rateField.none, 'Kein Limit');
  assert.equal(componentText('fr').rateField.kb, 'Ko/s');
});

test('the field writes its units as a speed is written in that language', () => {
  const unitOf = (rate: string) => rate.replace(/^[\p{Nd}\s]+/u, '');
  for (const lang of COMPONENT_LANGUAGES) {
    const { kb, mb } = componentText(lang).rateField;
    assert.equal(kb, unitOf(formatRate(3 * 1024, lang)), lang);
    assert.equal(mb, unitOf(formatRate(3 * 1024 ** 2, lang)), lang);
  }
});

test('a speed takes the largest unit that keeps it at one or more, in steps of 1024', () => {
  assert.equal(formatRate(512, 'en'), '512 byte/s');
  assert.equal(formatRate(2_458, 'en'), '2.4 KB/s');
  assert.equal(formatRate(16_043_213, 'en'), '15.3 MB/s');
  assert.equal(formatRate(245.6 * 1024 ** 2, 'en'), '246 MB/s');
});

test('a speed is written in the language of the page', () => {
  assert.equal(formatRate(2_458, 'de'), '2,4 KB/s');
  assert.equal(formatRate(2_458, 'fr'), '2,4\u202fKo/s');
});

test('counted in bits, a rate reads in Mbit/s from the slowest line to the fastest', () => {
  assert.deepEqual(rateShown(12, 'bits'), { amount: '0.1', unit: 'mbit' });
  assert.deepEqual(rateShown(122, 'bits'), { amount: '1', unit: 'mbit' });
  assert.deepEqual(rateShown(1024, 'bits'), { amount: '8.39', unit: 'mbit' });
  assert.deepEqual(rateShown(122_070, 'bits'), { amount: '1000', unit: 'mbit' });
  assert.deepEqual(rateShown(0, 'bits'), { amount: '', unit: 'mbit' });
});

test('an amount typed in Mbit/s with two decimals reads the same after the field is left', () => {
  for (let hundredths = 1; hundredths <= 100_000; hundredths += hundredths < 2000 ? 1 : 77) {
    const typed = String(hundredths / 100);
    assert.equal(rateShown(rateTyped(typed, 'mbit')!, 'bits').amount, typed);
  }
  assert.equal(rateTyped('100', 'mbit'), 12_207);
  assert.equal(rateTyped('0,1', 'mbit'), 12);
  assert.equal(rateTyped('', 'mbit'), 0);
  assert.equal(rateTyped('fast', 'mbit'), null);
});

const BIT_MARKS = [
  ...Array.from({ length: 10 }, (_, i) => (i + 1) / 10),
  ...Array.from({ length: 18 }, (_, i) => 1.5 + i / 2),
  ...Array.from({ length: 90 }, (_, i) => 11 + i),
  ...Array.from({ length: 5 }, (_, i) => 110 + i * 10),
].map(String);

test('stepping up in Mbit/s goes by tenths, halves, ones and tens', () => {
  const up: string[] = [];
  for (let kb = 0; up.length < BIT_MARKS.length; up.push(rateShown(kb, 'bits').amount)) kb = rateStep(kb, 1, 'bits');
  assert.deepEqual(up, BIT_MARKS);
});

test('stepping down in Mbit/s lands on the marks of the way up and ends at no limit', () => {
  const down: string[] = [];
  for (let kb = rateTyped('150', 'mbit')!; kb > 0; kb = rateStep(kb, -1, 'bits')) down.push(rateShown(kb, 'bits').amount);
  assert.deepEqual(down.reverse(), BIT_MARKS);
  assert.equal(rateStep(0, -1, 'bits'), 0);
});

test('a rate between two marks in Mbit/s steps to the nearest one in that direction', () => {
  const step = (typed: string, direction: 1 | -1) => rateShown(rateStep(rateTyped(typed, 'mbit')!, direction, 'bits'), 'bits').amount;
  assert.equal(step('8.39', 1), '8.5');
  assert.equal(step('8.39', -1), '8');
  assert.equal(step('0.05', 1), '0.1');
  assert.equal(step('0.05', -1), '');
});

test('the field names the unit it shows, Mbit/s in every language', () => {
  const text = componentText('fr').rateField;
  assert.equal(rateUnitText('kb', text), 'Ko/s');
  assert.equal(rateUnitText('mb', text), 'Mo/s');
  assert.equal(rateUnitText('mbit', text), 'Mbit/s');
});

test('a speed counted in bits takes steps of 1000', () => {
  assert.equal(formatRate(100, 'en', 'bits'), '800 bit/s');
  assert.equal(formatRate(125, 'en', 'bits'), '1 Kbit/s');
  assert.equal(formatRate(312_500, 'en', 'bits'), '2.5 Mbit/s');
  assert.equal(formatRate(31_250_000, 'en', 'bits'), '250 Mbit/s');
  assert.equal(formatRate(1_250_000_000, 'en', 'bits'), '10 Gbit/s');
  assert.equal(formatRate(0, 'en', 'bits'), '0 bit/s');
});

test('a speed in bits keeps its unit and follows the language in its number', () => {
  assert.equal(formatRate(312_500, 'de', 'bits').replace(/\s/, ' '), '2,5 Mbit/s');
  assert.equal(formatRate(312_500, 'fa', 'bits').replace(/\s/, ' '), '۲٫۵ Mbit/s');
  for (const lang of COMPONENT_LANGUAGES) assert.match(formatRate(312_500, lang, 'bits'), /5\s?Mbit\/s$|۵\s?Mbit\/s$/, lang);
});
