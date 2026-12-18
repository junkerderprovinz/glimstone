import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function rule(selector: string): string {
  const at = CSS.indexOf(`${selector} {`);
  assert.ok(at >= 0, `no rule ${selector}`);
  return CSS.slice(at + selector.length + 2, CSS.indexOf('}', at));
}

const LIT = '.glim-choice:is(:hover, :focus-visible):not(:disabled)';

test('a choice tile takes the accent under the pointer and the keyboard alike', () => {
  const lit = rule(LIT);
  assert.match(lit, /background-color: color-mix\(in oklab, var\(--accent\) var\(--choice-wash\), var\(--stone-surface2\)\);/);
  assert.doesNotMatch(lit, /box-shadow|border|outline/);
});

test('a choice tile lights by its surface alone, without an edge line', () => {
  const rest = rule('.glim-choice');
  assert.match(rest, /background-color: var\(--stone-surface2\);/);
  assert.doesNotMatch(rest, /box-shadow|\bborder:/);
});

test('a choice tile lights on the control time, so the motion level reaches it', () => {
  const rest = rule('.glim-choice');
  assert.match(rest, /transition: background-color var\(--motion-control-dur\) var\(--motion-ease\);/);
});

test('a disabled choice tile does not light', () => {
  const off = rule('.glim-choice:disabled');
  assert.match(off, /background-color: light-dark\(rgb\(0 0 0 \/ 0\.05\), rgb\(255 255 255 \/ 0\.06\)\);/);
  assert.match(off, /cursor: not-allowed;/);
});

test("a choice tile's glyph rests in the accent's ink on a flat chip and fills with the accent when the tile lights", () => {
  const rest = rule('.glim-choice-glyph');
  assert.match(rest, /background-color: var\(--stone-surface\);/);
  assert.doesNotMatch(rest, /box-shadow/);
  assert.match(rest, /color: var\(--accent-glyph\);/);
  const lit = rule(`${LIT} .glim-choice-glyph`);
  assert.match(lit, /background-color: var\(--accent\);/);
  assert.match(lit, /color: var\(--accent-contrast\);/);
});

test('a choice tile has no arrow, and its picture rises a little when the tile lights', () => {
  assert.doesNotMatch(CSS, /\.glim-choice[^{,]*::after/);
  assert.match(rule('.glim-choice-art'), /transition: translate var\(--motion-control-dur\) var\(--motion-ease\)/);
  assert.match(rule(`${LIT} .glim-choice-art`), /translate: 0 -2px/);
});

test('a stacked choice tile puts its picture above its words, all at the start', () => {
  const stacked = rule('.glim-choice--stacked');
  assert.match(stacked, /grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(stacked, /align-content: start;/);
  assert.match(stacked, /justify-items: start;/);
});

test('stacked choice tiles share a grid that fits as many to a line as have room', () => {
  assert.match(rule('.glim-choice-grid'), /grid-template-columns: repeat\(auto-fit, minmax\(9rem, 1fr\)\);/);
});
