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
  assert.match(lit, /box-shadow: inset 0 0 0 var\(--choice-edge\) var\(--accent-ink\);/);
});

test('a choice tile rests with an edge already in place, so nothing shifts when it lights', () => {
  const rest = rule('.glim-choice');
  assert.match(rest, /background-color: var\(--stone-surface2\);/);
  assert.match(rest, /box-shadow: inset 0 0 0 var\(--choice-edge\) transparent;/);
  assert.doesNotMatch(rest, /\bborder:/);
});

test('a choice tile lights on the control time, so the motion level reaches it', () => {
  const rest = rule('.glim-choice');
  assert.match(rest, /transition:\s*background-color var\(--motion-control-dur\) var\(--motion-ease\),\s*box-shadow var\(--motion-control-dur\) var\(--motion-ease\);/);
});

test('a disabled choice tile does not light', () => {
  const off = rule('.glim-choice:disabled');
  assert.match(off, /background-color: light-dark\(rgb\(0 0 0 \/ 0\.05\), rgb\(255 255 255 \/ 0\.06\)\);/);
  assert.match(off, /cursor: not-allowed;/);
});
