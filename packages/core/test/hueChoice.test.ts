import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hueVars } from '../src/appearance.ts';
import { componentText } from '../src/componentTexts.ts';
import { HUE_CHOICES, HUE_CHOICE_TEXT as T, hueChoiceStep, hueName, hueOwn, huePlace, hueStyle } from '../src/hueChoice.ts';

test('the row offers no colour and the eight rainbow colours in their palette order', () => {
  assert.deepEqual(HUE_CHOICES, ['', 'red', 'orange', 'sunflower', 'green', 'teal', 'blue', 'purple', 'magenta']);
  assert.equal(huePlace('red'), 0);
  assert.equal(huePlace('magenta'), 7);
  assert.equal(huePlace(undefined), undefined);
  assert.equal(huePlace('#123456'), undefined);
});

test('a colour mixed outside the palette is kept as lower-case hex', () => {
  assert.equal(hueOwn('#1D99F3'), '#1d99f3');
  assert.equal(hueOwn('teal'), undefined);
  assert.equal(hueOwn('#12345'), undefined);
  assert.equal(hueOwn(undefined), undefined);
});

test('a palette colour takes the hue variables of its place', () => {
  assert.deepEqual(hueStyle('teal'), hueVars(4));
});

test('a mixed colour takes the same set of variables, so every hue rule works with it', () => {
  const vars = hueStyle('#1d99f3');
  assert.equal(vars?.['--item-hue'], '#1d99f3');
  assert.deepEqual(Object.keys(vars!).sort(), Object.keys(hueVars(0)).sort());
});

test('no colour gives no variables', () => {
  assert.equal(hueStyle(undefined), undefined);
  assert.equal(hueStyle('plaid'), undefined);
});

test('the arrow keys walk the row round and follow the reading direction', () => {
  const count = HUE_CHOICES.length;
  assert.equal(hueChoiceStep('ArrowRight', 0, count, false), 1);
  assert.equal(hueChoiceStep('ArrowLeft', 0, count, false), count - 1);
  assert.equal(hueChoiceStep('ArrowRight', 0, count, true), count - 1);
  assert.equal(hueChoiceStep('ArrowDown', count - 1, count, false), 0);
  assert.equal(hueChoiceStep('ArrowUp', 2, count, false), 1);
  assert.equal(hueChoiceStep('Enter', 2, count, false), undefined);
});

test('every choice has a name, a mixed colour says it is one', () => {
  assert.equal(hueName('', T), 'No colour');
  assert.equal(hueName('sunflower', T), 'Sunflower');
  assert.equal(hueName('#1d99f3', T), 'Own colour #1d99f3');
  assert.equal(hueName('teal', componentText('de').hueChoice), 'Petrol');
});
