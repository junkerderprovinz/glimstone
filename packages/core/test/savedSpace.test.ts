import assert from 'node:assert/strict';
import { test } from 'node:test';
import { componentText } from '../src/componentTexts.ts';
import { SAVED_SPACE_TEXT, savedSpaceView } from '../src/savedSpace.ts';

const GB = 1024 ** 3;
const servers = [
  { name: 'Tower', bytes: 600 * GB },
  { name: 'Attic', bytes: 300 * GB },
  { name: 'Office', bytes: 100 * GB },
];

test('the parts fill the upper bar and what they take together is measured against it', () => {
  const view = savedSpaceView(servers, 250 * GB, SAVED_SPACE_TEXT, 'en');
  assert.deepEqual(view.parts.map((p) => p.width), ['60%', '30%', '10%']);
  assert.equal(view.together, '25%');
});

test('the sentence says what is taken, what it would be apart and what is saved', () => {
  const view = savedSpaceView(servers, 250 * GB, SAVED_SPACE_TEXT, 'en');
  assert.equal(view.sentence, 'Takes 250 GB. Kept apart it would be 1,000 GB. Saved: 750 GB.');
  assert.match(savedSpaceView(servers, 250 * GB, componentText('de').savedSpace, 'de').sentence, /^Belegt 250\sGB\. .* Gespart: 750\sGB\.$/);
});

test('a store that takes more than its parts saves nothing and stays inside the bar', () => {
  const view = savedSpaceView([{ name: 'Tower', bytes: 80 * GB }], 100 * GB, SAVED_SPACE_TEXT, 'en');
  assert.equal(view.together, '100%');
  assert.equal(view.parts[0]!.width, '80%');
  assert.match(view.sentence, /Saved: 0 /);
});

test('without parts the bars are empty', () => {
  assert.equal(savedSpaceView([], 0, SAVED_SPACE_TEXT, 'en').together, '0%');
});
