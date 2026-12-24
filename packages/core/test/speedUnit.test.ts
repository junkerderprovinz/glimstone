import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENT_LANGUAGES, componentText } from '../src/componentTexts.ts';
import { SPEED_UNIT_TEXT, speedUnitItems } from '../src/speedUnit.ts';

test('the choice offers bytes first and then bits', () => {
  assert.deepEqual(speedUnitItems(SPEED_UNIT_TEXT), [
    { id: 'bytes', label: 'MB/s' },
    { id: 'bits', label: 'Mbit/s' },
  ]);
});

test('the choice writes the megabyte as the rate field does in that language', () => {
  assert.equal(speedUnitItems(componentText('fr').speedUnit)[0]!.label, 'Mo/s');
  for (const lang of COMPONENT_LANGUAGES) {
    const [bytes, bits] = speedUnitItems(componentText(lang).speedUnit);
    assert.equal(bytes!.label, componentText(lang).rateField.mb, lang);
    assert.equal(bits!.label, 'Mbit/s', lang);
  }
});

test('the info names both units as the choice writes them', () => {
  for (const lang of COMPONENT_LANGUAGES) {
    const text = componentText(lang).speedUnit;
    for (const { label } of speedUnitItems(text)) assert.ok(text.info.includes(label), `${lang}: ${label}`);
  }
});

test('the choice speaks the language it is given', () => {
  assert.equal(SPEED_UNIT_TEXT.label, 'Show speeds in');
  assert.equal(componentText('de').speedUnit.label, 'Geschwindigkeit in');
});
