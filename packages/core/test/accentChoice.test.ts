import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACCENTS, DEFAULT_ACCENT, SYSTEM_ACCENT } from '../src/appearance.ts';
import { componentText } from '../src/componentTexts.ts';
import { ACCENT_CHOICE_TEXT as T, accentChecked, accentChoices, accentName, accentOwn, accentPlace } from '../src/accentChoice.ts';

test('a preset is found by its colour in any case', () => {
  assert.equal(accentPlace('#1D99F3'), 1);
  assert.equal(accentPlace('#1d99f3'), 1);
  assert.equal(accentPlace('#ff7eb6'), 7);
});

test('the default accent is the first preset, so an untouched setting marks Sunflower', () => {
  assert.equal(accentPlace(undefined), 0);
  assert.equal(accentPlace(''), 0);
  assert.equal(accentPlace(DEFAULT_ACCENT), 0);
});

test('the system colour and an own colour are no preset', () => {
  assert.equal(accentPlace(SYSTEM_ACCENT), undefined);
  assert.equal(accentPlace('#123456'), undefined);
});

test('an own colour is a valid hex outside the presets, kept in lower case', () => {
  assert.equal(accentOwn('#12AB56'), '#12ab56');
  assert.equal(accentOwn('#1D99F3'), undefined);
  assert.equal(accentOwn(undefined), undefined);
  assert.equal(accentOwn(SYSTEM_ACCENT), undefined);
  assert.equal(accentOwn('#12345'), undefined);
});

test('the row offers the presets, after the system word where the device gives a colour', () => {
  assert.deepEqual(accentChoices(undefined), ACCENTS.map((a) => a.hex));
  assert.deepEqual(accentChoices('#3b8f5a'), [SYSTEM_ACCENT, ...ACCENTS.map((a) => a.hex)]);
});

test('the choice in force is checked by its place in the row', () => {
  assert.equal(accentChecked(undefined, undefined), 0);
  assert.equal(accentChecked('#1d99f3', undefined), 1);
  assert.equal(accentChecked('#1d99f3', '#3b8f5a'), 2);
  assert.equal(accentChecked(SYSTEM_ACCENT, '#3b8f5a'), 0);
});

test('an own colour checks nothing in the row', () => {
  assert.equal(accentChecked('#123456', undefined), -1);
});

test('the system word without a device colour paints the default, so Sunflower is checked', () => {
  assert.equal(accentChecked(SYSTEM_ACCENT, undefined), 0);
});

test('a choice is called by the palette name of its colour, the system word as such, an own colour by its hex', () => {
  assert.equal(accentName('#FCC419', T), T.sunflower);
  assert.equal(accentName('#1D99F3', T), T.blue);
  assert.equal(accentName('#FF7EB6', T), T.magenta);
  assert.equal(accentName(SYSTEM_ACCENT, T), T.system);
  assert.equal(accentName('#12ab56', T), `${T.own} #12ab56`);
});

test('every preset has a name in the row text', () => {
  for (const a of ACCENTS) assert.ok(accentName(a.hex, T));
});

test('the row speaks the language it is asked for', () => {
  const de = componentText('de').accentChoice;
  assert.equal(de.system, 'Systemfarbe');
  assert.equal(de.own, 'Eigene Farbe');
  assert.equal(accentName('#FCC419', de), 'Sonnenblume');
});

test('the colour picker behind the own swatch speaks the language of the row', () => {
  const { accentChoice, hueChoice } = componentText('de');
  assert.equal(accentChoice.picker?.apply, 'Übernehmen');
  assert.equal(accentChoice.picker?.hue, 'Farbton');
  assert.equal(hueChoice.picker?.apply, 'Übernehmen');
});

test('every language has all words of the colour picker', () => {
  for (const lang of ['en', 'de', 'fr', 'ja', 'ar', 'sr', 'zh']) {
    const picker = componentText(lang).accentChoice.picker!;
    for (const key of ['area', 'hue', 'hex', 'apply', 'swatches', 'eyedropper'] as const) assert.ok(picker[key], `${lang} ${key}`);
  }
});
