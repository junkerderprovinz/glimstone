import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { REGIONS, foundRegion, regionFlag, regionLocale, regionOptions } from '../src/region.ts';

test('a picked region wins over the browser', () => {
  assert.equal(regionLocale('en-GB', 'US', ['en-GB']), 'en-US');
  assert.equal(regionLocale('de-AT', 'ch', ['de-DE']), 'de-CH');
});

test('without a pick the first browser tag in the app language that names a region decides', () => {
  assert.equal(regionLocale('en-GB', '', ['de-AT', 'en', 'en-US', 'en-AU']), 'en-US');
  assert.equal(regionLocale('fr-FR', '', ['fr-CA']), 'fr-CA');
});

test('a browser that names no region in the app language keeps the app locale', () => {
  assert.equal(regionLocale('pt-PT', '', ['fr-FR']), 'pt-PT');
  assert.equal(regionLocale('en-GB', '', ['en']), 'en-GB');
  assert.equal(regionLocale('en-GB', '', []), 'en-GB');
});

test('Bokmål and Nynorsk count as Norwegian', () => {
  assert.equal(regionLocale('nb-NO', '', ['nn-NO']), 'nb-NO');
  assert.equal(regionLocale('nb-NO', '', ['nb-SJ']), 'nb-SJ');
  assert.equal(regionLocale('no', '', ['nb-NO']), 'no-NO');
});

test('the region joins the base language and keeps its script', () => {
  assert.equal(regionLocale('zh-Hans-CN', 'TW', []), 'zh-Hans-TW');
  assert.equal(regionLocale('sr-Cyrl-RS', '', ['sr-Latn-BA']), 'sr-Cyrl-BA');
  assert.equal(regionLocale('en', '', ['en-IE']), 'en-IE');
});

test('pseudo languages pass through untouched', () => {
  assert.equal(regionLocale('en-XA', 'US', ['en-US']), 'en-XA');
  assert.equal(regionLocale('ar-XB', '', ['ar-EG']), 'ar-XB');
});

test('without a navigator the browser counts as naming no region', () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: undefined, configurable: true });
  try {
    assert.equal(regionLocale('en-GB', ''), 'en-GB');
    assert.equal(regionLocale('en-GB', 'NZ'), 'en-NZ');
  } finally {
    if (saved) Object.defineProperty(globalThis, 'navigator', saved);
  }
});

test('the browser tags default to navigator.languages', () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { languages: ['en-CA'], language: 'en-CA' }, configurable: true });
  try {
    assert.equal(regionLocale('en-GB', ''), 'en-CA');
  } finally {
    if (saved) Object.defineProperty(globalThis, 'navigator', saved);
  }
});

test('the list holds every ISO 3166 country once, and Kosovo', () => {
  assert.equal(REGIONS.length, 250);
  assert.equal(new Set(REGIONS).size, REGIONS.length);
  for (const code of ['AQ', 'BV', 'GS', 'HM', 'SJ', 'TF', 'XK', 'US', 'AT']) assert.ok(REGIONS.includes(code), code);
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  assert.deepEqual(REGIONS.filter((code) => names.of(code) === code), []);
});

test('the found region is what the automatic choice resolves to', () => {
  assert.equal(foundRegion('en-GB', ['en-US']), 'US');
  assert.equal(foundRegion('en-GB', ['de-AT']), 'GB');
  assert.equal(foundRegion('en', []), 'US');
});

test('the options start with the automatic choice and name the region it found', () => {
  const options = regionOptions('en-GB', 'Automatic ({region})', ['en-US']);
  assert.deepEqual(options[0], { value: '', label: 'Automatic (United States)', flag: 'US' });
  assert.ok(options.slice(1).every((o) => o.flag === o.value));
  assert.equal(options.length, REGIONS.length + 1);
});

test('the countries carry names in the app language, sorted in its order', () => {
  const options = regionOptions('de-AT', 'Automatisch ({region})', ['de-AT']).slice(1);
  assert.equal(options[0]!.label, 'Afghanistan');
  assert.equal(options.find((o) => o.value === 'AT')!.label, 'Österreich');
  const labels = options.map((o) => o.label);
  assert.deepEqual(labels, [...labels].sort((a, b) => a.localeCompare(b, 'de-AT')));
  assert.ok(labels.indexOf('Österreich') < labels.indexOf('Pakistan'));
});

test('a flag carries its emoji and the code flags.css keys on', () => {
  assert.deepEqual(regionFlag('AT'), { flag: 'at', text: '🇦🇹' });
});

test('every country in the list has a flag file and a rule that points at it', () => {
  const sheet = readFileSync(new URL('../flags.css', import.meta.url), 'utf8');
  const missing = REGIONS.map((code) => code.toLowerCase()).filter(
    (code) => !existsSync(new URL(`../flags/${code}.svg`, import.meta.url)) || !sheet.includes(`[data-flag="${code}"] { background-image: url("./flags/${code}.svg"); }`),
  );
  assert.deepEqual(missing, []);
});
