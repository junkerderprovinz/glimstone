import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function rule(selector: string, from = 0): string {
  const at = CSS.indexOf(`${selector} {`, from);
  assert.ok(at >= 0, `no rule ${selector}`);
  return CSS.slice(at + selector.length + 2, CSS.indexOf('}', at));
}

const z = (name: string) => Number(CSS.match(new RegExp(`--z-${name}:\\s*(\\d+);`))?.[1]);

test("the new dots lie above a window and below the menus it opens", () => {
  const layer = rule('.glim-new-layer');
  assert.match(layer, /position: fixed;/);
  assert.match(layer, /z-index: var\(--z-marks\);/);
  assert.ok(z('window') < z('marks') && z('marks') < z('menu'), `${z('marks')}`);
});

test('the layer lets every press through and only its dots take one', () => {
  assert.match(rule('.glim-new-layer'), /pointer-events: none;/);
  assert.match(rule('.glim-new-dot'), /pointer-events: auto;/);
});

test("a new dot keeps the settled green in every colour mode, ringed in the page's ground", () => {
  const dot = rule('.glim-new-dot');
  assert.match(dot, /background-color: var\(--status-ok-solid\);/);
  assert.match(dot, /0 0 0 2px var\(--stone-ground\)/);
  assert.doesNotMatch(dot, /--accent|--hue/);
});

test('a finger gets forty pixels to hit the dot', () => {
  const coarse = CSS.slice(CSS.indexOf('@media (pointer: coarse)', CSS.indexOf('.glim-new-dot {')));
  assert.match(coarse.slice(0, 160), /\.glim-new-dot::before \{[^}]*inset: -14px;/);
});

test('in a list the dot marks its line, and a seen change loses the green and the glow', () => {
  const still = rule('.glim-new-dot-still');
  assert.match(still, /position: static;/);
  assert.match(still, /pointer-events: none;/);
  const seen = rule('.glim-new-dot-seen');
  assert.match(seen, /background-color: var\(--stone-text-muted\);/);
  assert.match(seen, /box-shadow: none;/);
});

test('the glow breathes on the pulse, and stops at off, under reduced motion and in a list', () => {
  const selector = ":root:not([data-motion='off']) .glim-new-dot:not(.glim-new-dot-still)";
  assert.match(rule(selector), /animation: glim-new-glow var\(--motion-pulse-dur\) ease-in-out infinite;/);
  assert.equal(CSS.split('animation: glim-new-glow').length, 2);
  const gate = CSS.lastIndexOf('@media', CSS.indexOf(selector));
  assert.match(CSS.slice(gate, gate + 60), /prefers-reduced-motion: no-preference/);
});
