import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeDocument } from './fakeDocument.ts';
import { applyTone, applyToneStrength, cacheAppearance, DEFAULT_TONE_STRENGTH, TONE_STRENGTHS } from '../src/appearance.ts';
import { oklabOf, stoneOf } from '../src/oklab.ts';
import { componentText, COMPONENT_LANGUAGES } from '../src/componentTexts.ts';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The value the last rule whose selector list holds `selector` gives `property`. */
function declared(selector: string, property: string): string {
  let found = '';
  for (const [, s, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!s!.split(',').map((x) => x.trim()).includes(selector)) continue;
    const m = body!.match(new RegExp(`(?<![\\w-])${property}\\s*:\\s*([^;]+);`));
    if (m) found = m[1]!.trim();
  }
  return found;
}

const chroma = (hex: string) => Math.hypot(...oklabOf(hex).slice(1));

let root: ReturnType<typeof fakeDocument>;
beforeEach(() => {
  root = fakeDocument();
});

test('the strengths are neutral, soft and strong, and soft is the default', () => {
  assert.deepEqual(TONE_STRENGTHS, ['neutral', 'soft', 'strong']);
  assert.equal(DEFAULT_TONE_STRENGTH, 'soft');
});

test('a strength goes onto the root, and anything else falls back to soft', () => {
  applyToneStrength('strong');
  assert.equal(root.attrs.get('data-tone'), 'strong');
  applyToneStrength('loud');
  assert.equal(root.attrs.get('data-tone'), 'soft');
  applyToneStrength(undefined);
  assert.equal(root.attrs.get('data-tone'), 'soft');
});

test('a tone of its own goes onto the root, and none hands the stone back to the accent', () => {
  applyTone('#228BE6');
  assert.equal(root.style.get('--tone'), '#228BE6');
  applyTone(undefined);
  assert.equal(root.style.has('--tone'), false);
  applyTone('blue');
  assert.equal(root.style.has('--tone'), false);
});

test('tone and strength travel with the cached look, so the first frame after a reload has them', async () => {
  cacheAppearance('soft', '', undefined, undefined, undefined, undefined, undefined, '#228be6', 'strong');
  const cached = JSON.parse(root.storage.get('glim-appearance')!);
  assert.equal(cached.tone, '#228be6');
  assert.equal(cached.toneStrength, 'strong');
  root = fakeDocument(root.storage);
  const fresh: typeof import('../src/appearance.ts') = await import('../src/appearance.ts?tone');
  fresh.applyCachedAppearance();
  assert.equal(root.style.get('--tone'), '#228be6');
  assert.equal(root.attrs.get('data-tone'), 'strong');
});

test('a page with no cached look opens on the accent at the soft strength', async () => {
  const fresh: typeof import('../src/appearance.ts') = await import('../src/appearance.ts?notone');
  fresh.applyCachedAppearance();
  assert.equal(root.style.has('--tone'), false);
  assert.equal(root.attrs.get('data-tone'), 'soft');
});

test('every stone step takes its hue from the tone and its tint from the strength', () => {
  const steps = [...css.matchAll(/oklch\(from var\(--([\w-]+)\) [\d.]+ (calc\(min\(calc\(c \* [\d.]+\), [\d.]+\) \* var\(--tone-strength\)\)|min\(calc\(c \* [\d.]+\), [\d.]+\)) h\)/g)];
  assert.ok(steps.length > 40, `${steps.length} stone steps`);
  for (const [step, source, tint] of steps) {
    assert.equal(source, 'tone', step);
    assert.match(tint!, /var\(--tone-strength\)/, step);
  }
});

test('the tone follows the accent until one is set, at the soft strength', () => {
  assert.equal(declared(':root', '--tone'), 'var(--accent)');
  assert.equal(declared(':root', '--tone-strength'), '1');
});

test('neutral takes the tint away and strong triples it', () => {
  assert.equal(declared(':root[data-tone="neutral"]', '--tone-strength'), '0');
  assert.equal(declared(':root[data-tone="strong"]', '--tone-strength'), '3');
});

test('a neutral stone is grey and a strong one carries three times the tint', () => {
  const soft = stoneOf('#228BE6', 0.235, 0.07, 0.011);
  assert.equal(chroma(stoneOf('#228BE6', 0.235, 0.07, 0.011, 0)) < 0.002, true);
  assert.ok(Math.abs(chroma(stoneOf('#228BE6', 0.235, 0.07, 0.011, 3)) - 3 * chroma(soft)) < 0.004);
});

test('every language names the ground tone, its row and its strengths', () => {
  for (const lang of COMPONENT_LANGUAGES) {
    const { tone, toneChoice } = componentText(lang);
    for (const key of ['label', 'hint', 'strength', 'neutral', 'soft', 'strong'] as const) assert.ok(tone[key], `${lang} ${key}`);
    assert.ok(toneChoice.follow, `${lang} follow`);
    assert.ok(toneChoice.picker?.apply, `${lang} picker`);
  }
  assert.equal(componentText('de').tone.label, 'Grundton');
});
