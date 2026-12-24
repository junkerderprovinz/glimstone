import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INSTANCE_CARD_TEXT, instanceEyebrow } from '../src/instanceCard.ts';
import { COMPONENT_LANGUAGES, componentText } from '../src/componentTexts.ts';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('the eyebrow names the kind and the system, joined with a dot', () => {
  assert.equal(instanceEyebrow('Container', 'Unraid'), 'Container · Unraid');
  assert.equal(instanceEyebrow('Android-App', 'Android 15'), 'Android-App · Android 15');
});

test('an unknown system leaves the kind alone', () => {
  assert.equal(instanceEyebrow('Desktop-App', undefined), 'Desktop-App');
  assert.equal(instanceEyebrow('Desktop-App', ''), 'Desktop-App');
  assert.equal(instanceEyebrow(undefined, undefined), '');
});

test('every language names the one button of a card', () => {
  for (const lang of COMPONENT_LANGUAGES) assert.ok(componentText(lang).instanceCard.open.trim(), lang);
  assert.equal(INSTANCE_CARD_TEXT.open, 'Open');
  assert.equal(componentText('de').instanceCard.open, 'Öffnen');
});

test('cards side by side share the tallest card\'s height, and in a single column each is as tall as its content', () => {
  assert.doesNotMatch(CSS.match(/\n  \.glim-instance-grid \{([^}]*)\}/)![1]!, /grid-auto-rows/);
  assert.match(CSS, /@media \(min-width: 68rem\) \{\s*\.glim-instance-grid \{ grid-auto-rows: 1fr; \}/);
  assert.doesNotMatch(CSS, /\.glim-instance \{[^}]*height: 100%/);
});

test('the tile is the full accent and a logo in currentColor takes the ink that reads on it', () => {
  const tile = CSS.match(/\n  \.glim-instance-mark \{([^}]*)\}/)![1]!;
  assert.match(tile, /background: var\(--accent\);/);
  assert.match(tile, /[^-]color: var\(--accent-contrast\);/);
});

test('the foot holds the line at the start and the button at the end', () => {
  assert.match(CSS, /\.glim-instance-note \{[^}]*margin-inline-end: auto;/);
  assert.match(CSS, /\.glim-instance-acts \{[^}]*margin-top: auto;/);
});
