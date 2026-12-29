import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeDocument } from './fakeDocument.ts';
import { applyLayout, cacheAppearance, DEFAULT_LAYOUT, LAYOUTS } from '../src/appearance.ts';
import { componentText, COMPONENT_LANGUAGES } from '../src/componentTexts.ts';
import { matchesStems } from '../../terms/check.mjs';

const glossary = JSON.parse(readFileSync(new URL('../../terms/terms.json', import.meta.url), 'utf8'));

// The plain values at the end are for browsers without relative colours (relativeColour.test.ts).
const source = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').split('@supports not (color: oklch(from')[0]!.replace(/\/\*[\s\S]*?\*\//g, '');
const OUTSIDE_WINDOWS = ':where(:not(.glim-modal-card *, .glim-sheet-panel *))';
const css = source.replaceAll(OUTSIDE_WINDOWS, '');
const CARDS = ':where(:root:not([data-layout="flat"]))';
const FLAT = ':where(:root[data-layout="flat"])';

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

test('with cards a sub-card is a filled inset whose title stays a plain line inside it', () => {
  const sub = `${CARDS} .glim-subcard`;
  assert.equal(declared(sub, 'background-color'), 'var(--stone-surface2)');
  assert.equal(declared(sub, 'border-radius'), 'var(--radius-nested)');
  assert.equal(declared(sub, 'padding'), 'var(--space-8)');
  assert.ok(!rules.some((r) => r.selectors.some((s) => s.startsWith(CARDS) && /glim-subcard-(title|head)/.test(s))), 'a title rule only with cards');
  assert.equal(declared('.glim-subcard-title', 'font-size'), 'var(--text-section)');
});

test('without cards a sub-card keeps no surface of its own', () => {
  for (const prop of ['background-color', 'border-radius', 'padding']) assert.equal(declared('.glim-subcard', prop), '', prop);
  assert.equal(declared('.glim-subcard-title', 'font-size'), 'var(--text-section)');
});

test('with cards what rests on surface2 in a sub-card steps up, and its fields and pills take the deeper steps', () => {
  const sub = `${CARDS} .glim-subcard`;
  assert.equal(declared(`:is(${sub}, .glim-connection) .glim-btn--subtle:not(:disabled, [aria-disabled="true"])`, 'background-color'), 'var(--stone-surface3)');
  assert.equal(declared(`${sub} .glim-sel--chip .glim-sel-seg:not(.glim-active)`, 'background-color'), 'var(--stone-surface3)');
  assert.equal(declared(`:is(.glim-well, ${sub}) .glim-page`, 'background-color'), 'var(--stone-surface3)');
  assert.equal(declared(sub, '--pill-ground'), 'var(--stone-surface3)');
  assert.ok(declared(sub, '--field-rest'), 'no field steps');
});

test('with cards an instance card on a card is a group as a sub-card is', () => {
  const group = ':where(:root:not([data-layout="flat"]) .glim-panel) .glim-instance';
  const sub = `${CARDS} .glim-subcard`;
  for (const prop of ['background-color', 'border-radius', '--pill-ground', '--field-rest', '--field-hover']) assert.equal(declared(group, prop), declared(sub, prop), prop);
  assert.equal(declared(group, 'box-shadow'), 'none');
  assert.equal(declared(`${group} .glim-btn--subtle:not(:disabled, [aria-disabled="true"])`, 'background-color'), 'var(--stone-surface3)');
  assert.equal(declared(`${group} .glim-btn-subtle:not(:disabled):is(:hover, :focus-visible)`, 'background-color'), 'var(--hover-raised)');
});

/** The rules at the start of the stylesheet's forced-colors block. */
function forced(): { selectors: string[]; body: string }[] {
  const at = css.indexOf('@media (forced-colors: active) {\n    :is(.glim-card');
  assert.ok(at >= 0);
  return [...css.slice(at, at + 4000).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, body]) => ({ selectors: list(s!), body: body! }));
}

test('in a contrast theme a sub-card with cards has an edge, and a card without cards none', () => {
  const block = forced();
  const edge = (selector: string) => block.filter((r) => r.selectors.some((s) => s.includes(selector))).map((r) => r.body.match(/border:\s*([^;]+);/)?.[1]?.trim());
  assert.ok(block.some((r) => r.selectors.some((s) => s.includes(`${CARDS} .glim-subcard,`)) && /CanvasText/.test(r.body)));
  assert.ok(edge(`${FLAT} :is(.glim-card, .glim-panel)`).includes('0'));
});

test('with cards each settings page is a card 48px high, 8px from the next', () => {
  assert.equal(declared('.glim-settings-tiles', 'gap'), 'var(--space-4)');
  assert.equal(declared('.glim-settings-tile', 'flex'), 'none');
  assert.equal(declared('.glim-settings-tile', 'min-height'), '3rem');
  assert.equal(declared('.glim-settings-tile', 'padding-inline'), 'var(--space-8)');
  assert.equal(declared('.glim-settings-tile', 'background-color'), 'var(--stone-surface)');
  assert.equal(declared('.glim-settings-tile', 'box-shadow'), declared('.glim-card', 'box-shadow'));
  assert.equal(declared('.glim-settings-tiles--reorder > .glim-settings-tile', 'user-select'), 'none');
});

// A sticky box never rises above its line, so a list that stuck at 0 would sit
// its own margin below the column's top line.
test("the settings list sticks as far above the column's top line as its margin reaches", () => {
  for (const list of ['.glim-settings-nav', '.glim-settings-tiles']) {
    const { body } = rules.find((r) => r.selectors.includes(list))!;
    const margin = body.match(/(?<![\w-])margin:\s*(calc\(-1 \* var\(--space-\d+\)\));/)?.[1];
    assert.ok(margin, list);
    assert.equal(body.match(/(?<![\w-])top:\s*([^;]+);/)?.[1], margin, list);
  }
});

test('without cards no card draws a surface, while what floats over the page keeps its own', () => {
  const card = `${FLAT} :is(.glim-card, .glim-panel)`;
  assert.equal(declared(card, 'background-color'), 'transparent');
  assert.equal(declared(card, 'box-shadow'), 'none');
  assert.equal(declared(`${FLAT} .glim-panel-action`, 'background-color'), 'transparent');
  for (const floating of ['.glim-modal-card', '.glim-menu', '.glim-bubble', '.glim-toast-card']) {
    assert.ok(!rules.some((r) => r.selectors.some((s) => s.startsWith(FLAT) && s.includes(floating))), floating);
  }
  assert.match(declared(card, '--stone-surface2'), /^light-dark\(oklch\(from var\(--tone\) 0\.94 /);
  assert.ok(declared(card, '--field-rest'), 'no deeper field steps');
});

test('the layout reaches no section of a window, which lies flat either way', () => {
  const steps = [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, s, body]) =>
    list(s!).filter((one) => /data-layout="flat"\]\)\)? \.glim-subcard/.test(one) || (/data-layout="flat"\][^)]*\) :is\(\.glim-card/.test(one) && /--stone-surface2:|--field-rest:/.test(body!))),
  );
  assert.ok(steps.length > 0);
  assert.deepEqual(steps.filter((s) => !s.includes(OUTSIDE_WINDOWS)), []);
});

test('on a phone a settings group without cards draws no card of its own', () => {
  assert.ok(!rules.some((r) => r.selectors.includes('.glim-settings-group') && /background-color|box-shadow/.test(r.body)));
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
