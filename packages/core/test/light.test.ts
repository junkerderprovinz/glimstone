import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeDocument } from './fakeDocument.ts';
import { applyLight, cacheAppearance, DEFAULT_LIGHT, LIGHT_LEVELS, LIGHT_STORED, STONE_TAPS, stoneTap } from '../src/appearance.ts';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The custom properties of the first block whose selector is exactly `selector`. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `no block ${selector}`);
  const body = css.slice(start + selector.length + 2, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
}

let root: ReturnType<typeof fakeDocument>;
beforeEach(() => {
  root = fakeDocument();
});

test('the light levels run from off to glow, and edge is the default', () => {
  assert.deepEqual(LIGHT_LEVELS, ['off', 'edge', 'glow']);
  assert.deepEqual(LIGHT_STORED, ['off', 'edge', 'glow', 'stone']);
  assert.equal(DEFAULT_LIGHT, 'edge');
});

test('a light level goes onto the root, a found stone survives, and anything else falls back to edge', () => {
  applyLight('glow');
  assert.equal(root.attrs.get('data-light'), 'glow');
  applyLight('stone');
  assert.equal(root.attrs.get('data-light'), 'stone');
  applyLight('blinding');
  assert.equal(root.attrs.get('data-light'), 'edge');
  applyLight(undefined);
  assert.equal(root.attrs.get('data-light'), 'edge');
});

test('the light travels with the cached look, so the first frame after a reload has it', async () => {
  cacheAppearance('soft', '', undefined, undefined, 'glow');
  assert.equal(JSON.parse(root.storage.get('glim-appearance')!).light, 'glow');
  root = fakeDocument(root.storage);
  const fresh: typeof import('../src/appearance.ts') = await import('../src/appearance.ts?light');
  fresh.applyCachedAppearance();
  assert.equal(root.attrs.get('data-light'), 'glow');
});

test('a page with no cached look opens at the default light', async () => {
  const fresh: typeof import('../src/appearance.ts') = await import('../src/appearance.ts?nolight');
  fresh.applyCachedAppearance();
  assert.equal(root.attrs.get('data-light'), DEFAULT_LIGHT);
});

test('five more taps on a chosen glow reveal the stone, and another level resets the count', () => {
  const state = { taps: 0 };
  for (let i = 1; i < STONE_TAPS; i++) assert.equal(stoneTap(state, 'glow', 'glow'), undefined);
  assert.equal(stoneTap(state, 'edge', 'glow'), undefined);
  assert.equal(state.taps, 0);
  for (let i = 1; i < STONE_TAPS; i++) stoneTap(state, 'glow', 'glow');
  assert.equal(stoneTap(state, 'glow', 'glow'), 'stone');
  assert.equal(stoneTap(state, 'glow', 'edge'), undefined);
});

test('without a level the raised step carries the edge, and off leaves the shadow alone', () => {
  const base = block(':root,\n[data-theme]');
  assert.match(base['--elevation-raised']!, /^var\(--light-edge\), /);
  assert.match(base['--light-edge']!, /^inset 0 1px 0 0 /);
  const off = block(':root[data-light="off"],\n:root[data-light="off"] [data-theme]');
  assert.equal(off['--light-edge'], 'inset 0 0 0 0 transparent');
  assert.doesNotMatch(off['--elevation-raised']!, /light-edge/);
  assert.equal(off['--elevation-control'], '0 0 0 0 transparent');
});

const GLOW = ':root:is([data-light="glow"], [data-light="stone"]),\n:root:is([data-light="glow"], [data-light="stone"]) [data-theme]';

test('glow lights the accent fill and the switch, and stone keeps the glow', () => {
  const glow = block(GLOW);
  const base = block(':root,\n[data-theme]');
  for (const name of ['--light-sheen', '--light-sheen-on', '--light-progress']) {
    assert.ok(glow[name] && glow[name] !== 'none', name);
    assert.equal(base[name], 'none', name);
  }
  for (const name of ['--elevation-accent', '--light-halo']) {
    assert.equal(base[name], '0 0 0 0 transparent', name);
    assert.match(glow[name]!, /rgb|color-mix/, name);
  }
});

test('glow shows on every surface and every accent fill, not only on the accent button', () => {
  const glow = block(GLOW);
  const base = block(':root,\n[data-theme]');
  assert.notEqual(glow['--light-edge'], base['--light-edge']);
  assert.notEqual(glow['--elevation-control'], base['--elevation-control']);
  assert.match(glow['--light-halo']!, /var\(--accent\)/);
  for (const part of ['.glim-btn--accent', '.glim-toggle-track[aria-checked="true"]']) {
    const rule = css.slice(css.indexOf(`${part} {`));
    assert.match(rule.slice(0, rule.indexOf('}')), /var\(--light-halo\)/, part);
  }
});

test('a selection is filled with the accent and catches the light the accent button does', () => {
  for (const part of ['.glim-sel-thumb', '.glim-sel .glim-sel-seg.glim-active', '.glim-sel-tile.glim-active', '.glim-nav-row.glim-active']) {
    const rule = css.slice(css.indexOf(`${part} {`));
    const body = rule.slice(0, rule.indexOf('}'));
    assert.match(body, /background-color: var\(--accent\);/, part);
    assert.match(body, /background-image: var\(--light-sheen\);/, part);
    assert.match(body, /box-shadow: var\(--elevation-accent\), var\(--light-halo\);/, part);
  }
});

test('the stone lays a fine grain over the page that takes no pointer', () => {
  const m = css.match(/:root\[data-light="stone"\] body::after \{([^}]*)\}/);
  assert.ok(m, 'no grain');
  assert.match(m[1]!, /pointer-events: none/);
  assert.match(m[1]!, /feTurbulence/);
  assert.match(m[1]!, /position: fixed/);
});

test('the grain\'s specks vary in lightness, so the overlay lightens some and darkens others', () => {
  const m = css.match(/:root\[data-light="stone"\] body::after \{([^}]*)\}/);
  const matrix = decodeURIComponent(m![1]!).match(/feColorMatrix values='([^']+)'/)![1]!.trim().split(/\s+/).map(Number);
  // Each colour row takes the noise's red channel, so no speck sits on the grey
  // that an overlay leaves as it is.
  for (const row of [0, 1, 2]) assert.ok(matrix[row * 5]! > 1, `row ${row}: ${matrix.slice(row * 5, row * 5 + 5).join(' ')}`);
  assert.equal(matrix[18], 0);
  assert.equal(matrix[19], 1);
});

test('the rail catches the light edge the cards do, but takes no lift', () => {
  const m = css.match(/\n\s*\.glim-sidebar \{([^}]*)\}/);
  assert.ok(m, 'no .glim-sidebar rule');
  assert.match(m[1]!, /background-color: var\(--stone-sidebar\);/);
  assert.match(m[1]!, /border-radius: var\(--radius-card\);/);
  assert.match(m[1]!, /box-shadow: var\(--light-edge\), var\(--hairline\);/);
  assert.doesNotMatch(m[1]!, /elevation/);
  const forced = css.slice(css.indexOf('@media (forced-colors: active) {\n    :is(.glim-card'));
  assert.match(forced.slice(0, forced.indexOf('}')), /\.glim-sidebar/);
});

test('the lit parts read the light tokens', () => {
  assert.match(css, /\.glim-btn--neutral \{[^}]*box-shadow: var\(--elevation-control\)/);
  assert.match(css, /\.glim-btn--accent \{[^}]*background-image: var\(--light-sheen\);[^}]*box-shadow: var\(--elevation-accent\)/);
  assert.match(css, /\.glim-toggle-track\[aria-checked="true"\] \{[^}]*background-image: var\(--light-sheen-on\)/);
});
