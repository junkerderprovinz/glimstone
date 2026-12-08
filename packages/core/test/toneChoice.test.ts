import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACCENTS } from '../src/appearance.ts';
import { componentText } from '../src/componentTexts.ts';
import { TONE_CHOICE_TEXT as T, toneChecked, toneChoices, toneName, toneOwn } from '../src/toneChoice.ts';

test('the row offers the accent first, then the presets', () => {
  assert.deepEqual(toneChoices(), ['', ...ACCENTS.map((a) => a.hex)]);
});

test('no tone checks the accent, and a preset is checked by its place after it', () => {
  assert.equal(toneChecked(undefined), 0);
  assert.equal(toneChecked(''), 0);
  assert.equal(toneChecked('#1d99f3'), 2);
  assert.equal(toneChecked('#FCC419'), 1);
});

test('an own tone checks nothing in the row', () => {
  assert.equal(toneChecked('#123456'), -1);
});

test('an own tone is a valid hex outside the presets, kept in lower case', () => {
  assert.equal(toneOwn('#12AB56'), '#12ab56');
  assert.equal(toneOwn('#1D99F3'), undefined);
  assert.equal(toneOwn(undefined), undefined);
  assert.equal(toneOwn('blue'), undefined);
});

test('a choice is called by its palette name, the accent as such, an own tone by its hex', () => {
  assert.equal(toneName('', T), T.follow);
  assert.equal(toneName('#1D99F3', T), T.blue);
  assert.equal(toneName('#12ab56', T), `${T.own} #12ab56`);
});

test('the row and its picker speak the language of the page', () => {
  const de = componentText('de').toneChoice;
  assert.equal(de.follow, 'Wie der Akzent');
  assert.equal(de.blue, componentText('de').hueChoice.blue);
  assert.equal(de.picker?.apply, componentText('de').colorPicker.apply);
});
