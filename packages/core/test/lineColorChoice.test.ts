import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACCENTS } from '../src/appearance.ts';
import { componentText } from '../src/componentTexts.ts';
import { LINE_COLOR_CHOICE_TEXT as T, lineColorChecked, lineColorChoices, lineColorName, lineColorOwn } from '../src/lineColorChoice.ts';

test('the row offers the default first, then the presets', () => {
  assert.deepEqual(lineColorChoices(), ['', ...ACCENTS.map((a) => a.hex)]);
});

test('an untouched line checks the default, and a preset is checked by its place after it', () => {
  assert.equal(lineColorChecked(undefined), 0);
  assert.equal(lineColorChecked('#1d99f3'), 2);
  assert.equal(lineColorChecked('#123456'), -1);
});

test('an own colour is a valid hex outside the presets', () => {
  assert.equal(lineColorOwn('#12AB56'), '#12ab56');
  assert.equal(lineColorOwn('#1D99F3'), undefined);
});

test('a choice is called by its palette name, the default as such, an own colour by its hex', () => {
  assert.equal(lineColorName('', T), T.default);
  assert.equal(lineColorName('#1D99F3', T), T.blue);
  assert.equal(lineColorName('#12ab56', T), `${T.own} #12ab56`);
});

test('the row and its picker speak the language of the page', () => {
  const de = componentText('de').lineColorChoice;
  assert.equal(de.default, 'Standardfarbe');
  assert.equal(de.blue, componentText('de').hueChoice.blue);
  assert.equal(de.picker?.apply, componentText('de').colorPicker.apply);
});
