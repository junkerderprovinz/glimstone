import { test } from 'node:test';
import assert from 'node:assert/strict';
import { componentText } from '../src/componentTexts.ts';
import { COLOR_CHOICE_TEXT, colorChoiceShown, colorChoiceTaken } from '../src/colorChoice.ts';

test('an untouched setting shows the app default and offers no way back', () => {
  assert.deepEqual(colorChoiceShown(undefined, '#1D99F3'), { color: '#1d99f3', changed: false });
});

test('a colour of its own shows in lower case and offers the way back', () => {
  assert.deepEqual(colorChoiceShown('#FF832B', '#1d99f3'), { color: '#ff832b', changed: true });
});

test('a stored colour equal to the default counts as untouched', () => {
  assert.deepEqual(colorChoiceShown('#1D99F3', '#1d99f3'), { color: '#1d99f3', changed: false });
});

test('a stored value that is no colour falls back to the default', () => {
  assert.deepEqual(colorChoiceShown('teal', '#1d99f3'), { color: '#1d99f3', changed: false });
});

test('picking the default hands back nothing, so the setting follows a later default', () => {
  assert.equal(colorChoiceTaken('#1D99F3', '#1d99f3'), undefined);
  assert.equal(colorChoiceTaken('#FF832B', '#1d99f3'), '#ff832b');
});

test('the words come in every language, the picker included', () => {
  assert.equal(COLOR_CHOICE_TEXT.reset, componentText('en').colorChoice.reset);
  assert.equal(componentText('de').colorChoice.picker?.apply, componentText('de').colorPicker.apply);
  assert.notEqual(componentText('de').colorChoice.reset, COLOR_CHOICE_TEXT.reset);
});
