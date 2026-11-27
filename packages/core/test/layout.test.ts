import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeDocument } from './fakeDocument.ts';
import { applyLayout, cacheAppearance, DEFAULT_LAYOUT, LAYOUTS } from '../src/appearance.ts';
import { componentText, COMPONENT_LANGUAGES } from '../src/componentTexts.ts';
import { matchesStems } from '../../terms/check.mjs';

const glossary = JSON.parse(readFileSync(new URL('../../terms/terms.json', import.meta.url), 'utf8'));

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const CARDS = ':where(:root:not([data-layout="flat"]))';

/** A selector list split at its top-level commas. */
function list(selector: string): string[] {
  const parts = [''];
  let depth = 0;
  for (const ch of selector) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts.map((s) => s.trim().replace(/\s+/g, ' '));
}

const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, body]) => ({ selectors: list(s!), body: body! }));

/** The value the last rule naming `selector` among its selectors gives `property`. */
function declared(selector: string, property: string): string {
  let found = '';
  for (const r of rules) {
    if (!r.selectors.includes(selector)) continue;
    const m = r.body.match(new RegExp(`(?<![\\w-])${property}\\s*:\\s*([^;]+);`));
    if (m) found = m[1]!.trim();
  }
  return found;
}

let root: ReturnType<typeof fakeDocument>;
beforeEach(() => {
  root = fakeDocument();
});

test('the layout is with cards or without, and with cards is the default', () => {
  assert.deepEqual(LAYOUTS, ['cards', 'flat']);
  assert.equal(DEFAULT_LAYOUT, 'cards');
});

test('a layout goes onto the root, and anything else falls back to cards', () => {
  applyLayout('flat');
  assert.equal(root.attrs.get('data-layout'), 'flat');
  applyLayout('tiles');
  assert.equal(root.attrs.get('data-layout'), 'cards');
  applyLayout(undefined);
  assert.equal(root.attrs.get('data-layout'), 'cards');
});

test('the layout travels with the cached look, so the first frame after a reload has it', async () => {
  cacheAppearance('soft', '', undefined, undefined, undefined, undefined, 'flat');
  assert.equal(JSON.parse(root.storage.get('glim-appearance')!).layout, 'flat');
  root = fakeDocument(root.storage);
  const fresh: typeof import('../src/appearance.ts') = await import('../src/appearance.ts?layout');
  fresh.applyCachedAppearance();
  assert.equal(root.attrs.get('data-layout'), 'flat');
});

test('a page with no cached look opens with cards', async () => {
  const fresh: typeof import('../src/appearance.ts') = await import('../src/appearance.ts?nolayout');
  fresh.applyCachedAppearance();
  assert.equal(root.attrs.get('data-layout'), 'cards');
});

test('a root without the attribute draws cards, so an app that never sets it gets the default', () => {
  assert.ok(rules.some((r) => r.selectors.includes(`${CARDS} .glim-subcard`)));
  assert.doesNotMatch(css, /\[data-layout="cards"\]/);
});

test('with cards a sub-card is a filled inset under a badge in its notch', () => {
  const sub = `${CARDS} .glim-subcard`;
  assert.equal(declared(sub, 'background-color'), 'var(--stone-surface2)');
  assert.equal(declared(sub, 'border-radius'), 'var(--radius-nested)');
  assert.equal(declared(sub, 'position'), 'relative');
  assert.equal(declared(`${CARDS} .glim-subcard--titled`, 'padding-top'), 'var(--space-9)');
  const title = `${CARDS} .glim-subcard-title`;
  assert.equal(declared(title, 'position'), 'absolute');
  assert.equal(declared(title, 'translate'), '0 -50%');
  assert.equal(declared(title, 'min-height'), '18px');
  assert.equal(declared(title, 'background-color'), 'var(--accent)');
  assert.equal(declared(title, 'color'), 'var(--accent-contrast)');
  assert.equal(declared(title, 'box-shadow'), 'var(--elevation-notch)');
});

test('without cards a sub-card keeps no surface of its own', () => {
  for (const prop of ['background-color', 'border-radius', 'padding']) assert.equal(declared('.glim-subcard', prop), '', prop);
  assert.equal(declared('.glim-subcard-title', 'font-size'), 'var(--text-section)');
});

test('with cards what rests on surface2 in a sub-card steps up, and its fields and pills take the deeper steps', () => {
  const sub = `${CARDS} .glim-subcard`;
  assert.equal(declared(`:is(${sub}, .glim-connection) .glim-btn--subtle`, 'background-color'), 'var(--stone-surface3)');
  assert.equal(declared(`${sub} .glim-sel--chip .glim-sel-seg:not(.glim-active)`, 'background-color'), 'var(--stone-surface3)');
  assert.equal(declared(`:is(.glim-well, ${sub}) .glim-page`, 'background-color'), 'var(--stone-surface3)');
  assert.equal(declared(sub, '--pill-ground'), 'var(--stone-surface3)');
  assert.ok(declared(sub, '--field-rest'), 'no field steps');
});

test('in a contrast theme a sub-card with cards has an edge and its badge one too', () => {
  const at = css.indexOf('@media (forced-colors: active) {\n    :is(.glim-card');
  assert.ok(at >= 0);
  const block = css.slice(at, css.indexOf('}', at));
  assert.ok(block.includes(`${CARDS} .glim-subcard,`));
  const edges = css.slice(at, css.indexOf('}', css.indexOf('}', at) + 1));
  assert.ok(edges.includes(`${CARDS} .glim-subcard-title`));
});

test('with cards the settings pages stand as tiles 4px apart, a finger high on a phone', () => {
  assert.equal(declared('.glim-settings-tiles', 'gap'), 'var(--space-2)');
  assert.equal(declared('.glim-settings-tile', 'flex'), 'none');
  assert.equal(declared('.glim-settings-tile', 'min-height'), '3rem');
  assert.equal(declared('.glim-settings-tiles--reorder > .glim-settings-tile', 'user-select'), 'none');
});

test('every language names the layout and its two values, and the cards in them', () => {
  for (const lang of COMPONENT_LANGUAGES) {
    const { layout, settingsNav } = componentText(lang);
    for (const word of [layout.label, layout.cards, layout.flat, layout.hint, settingsNav.resetOrder]) assert.ok(word.trim(), lang);
    assert.notEqual(layout.cards, layout.flat, lang);
    assert.match(settingsNav.moved('X', 2, 9), /X/, lang);
    const card = glossary.terms.card[lang];
    const mode = card.stemsAt ?? glossary.languages[lang].stems;
    for (const value of [layout.cards, layout.flat]) assert.ok(matchesStems(value, card.stems, mode), `${lang}: "${value}" lacks the glossary's card`);
  }
  assert.equal(componentText('de').layout.cards, 'Mit Karten');
  assert.equal(componentText('en').settingsNav.moved('Look', 1, 9), 'Look, place 1 of 9');
});
