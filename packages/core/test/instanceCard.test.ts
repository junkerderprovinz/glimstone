import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brandTileVars, INSTANCE_CARD_TEXT, instanceEyebrow, logoMask } from '../src/instanceCard.ts';
import { contrastOn } from '../src/contrast.ts';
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

test('cards side by side share the tallest card\'s height, and where their room holds one column each is as tall as its content', () => {
  assert.doesNotMatch(CSS.match(/\n  \.glim-instance-grid \{([^}]*)\}/)![1]!, /grid-auto-rows/);
  assert.match(CSS, /\.glim-instance-room \{ container: instance-room \/ inline-size; \}/);
  assert.match(CSS, /@container instance-room \(width >= 49rem\) \{\s*\.glim-instance-grid \{ grid-auto-rows: 1fr; \}/);
  assert.doesNotMatch(CSS, /@media[^{]*\{\s*\.glim-instance-grid \{ grid-auto-rows/);
  assert.doesNotMatch(CSS, /\.glim-instance \{[^}]*height: 100%/);
});

test('the tile is the full accent and a logo in currentColor takes the ink that reads on it', () => {
  const tile = CSS.match(/\n  \.glim-instance-mark \{([^}]*)\}/)![1]!;
  assert.match(tile, /background: var\(--instance-brand, var\(--accent\)\);/);
  assert.match(tile, /[^-]color: var\(--instance-brand-ink, var\(--accent-contrast\)\);/);
});

test('an app from elsewhere takes its logo\'s colour with the ink that reads on it', () => {
  assert.deepEqual(brandTileVars('#3DDBD9'), { '--instance-brand': '#3DDBD9', '--instance-brand-ink': contrastOn('#3DDBD9') });
  assert.equal(brandTileVars('#1A1A1A')['--instance-brand-ink'], '#FFFFFF');
});

test('a logo at an address becomes a mask, quoted so any address survives', () => {
  assert.equal(logoMask('data:image/svg+xml,a"b'), 'url("data:image/svg+xml,a\\"b")');
});

test('the foot holds the line at the start and the button at the end', () => {
  assert.match(CSS, /\.glim-instance-note \{[^}]*margin-inline-end: auto;/);
  assert.match(CSS, /\.glim-instance-acts \{[^}]*margin-top: auto;/);
});
