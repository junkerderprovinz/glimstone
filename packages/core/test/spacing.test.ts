import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// Room kept free for a button that sits inside a field is the button's size,
// not a distance.
const SIZES = new Set(['4.25rem', '2.4rem', '14rem', '0.85rem']);

const steps = [...css.matchAll(/--space-(\d+):\s*([\d.]+)rem;/g)].map((m) => [Number(m[1]), Number(m[2]) * 16] as const);

test('the spacing steps climb, 2px apart up to 16px', () => {
  assert.equal(steps.length, 13);
  steps.forEach(([n], i) => assert.equal(n, i + 1));
  for (let i = 1; i < 8; i++) assert.equal(steps[i]![1] - steps[i - 1]![1], 2);
  for (let i = 8; i < steps.length; i++) assert.ok(steps[i]![1] > steps[i - 1]![1]);
});

test('every padding, margin and gap in rem reads a step', () => {
  const loose: string[] = [];
  for (const m of css.matchAll(/(?:^|[{;])\s*((?:padding|margin)(?:-[a-z-]+)?|gap|row-gap|column-gap)\s*:\s*([^;{}]+);/gm)) {
    for (const length of m[2]!.match(/-?[\d.]+rem/g) ?? []) {
      if (!SIZES.has(length.replace(/^-/, ''))) loose.push(`${m[1]}: ${m[2]!.trim()}`);
    }
  }
  assert.deepEqual(loose, []);
});

const px = (value: string) => {
  const step = value.match(/^var\(--space-(\d+)\)$/);
  if (step) return steps[Number(step[1]) - 1]![1];
  return parseFloat(value) * 16;
};
const declared = (selector: string, prop: string) => {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `no rule ${selector}`);
  const body = css.slice(start + selector.length + 2, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]))[prop];
};

test('a fold starts its label and its text at the content edge, where what stands around it starts', () => {
  assert.equal(declared('.glim-disclosure-trigger', 'margin-inline'), 'calc(-1 * var(--row-pad))');
  assert.equal(declared('.glim-disclosure-trigger', 'padding'), 'var(--space-2) var(--row-pad)');
  assert.equal(declared('.glim-disclosure-body', 'padding'), 'var(--space-2) 0 var(--space-6)');
});

test('a rail row, a page tab and a tile sit on the 4px grid', () => {
  for (const name of ['--nav-row-h', '--seg-pinned-h']) {
    const value = declared(':root', name)!;
    assert.equal(px(value) % 4, 0, `${name}: ${value}`);
  }
  for (const selector of ['.glim-nav-row', '.glim-sel-tile', '.glim-sel-seg--lg']) {
    const pad = declared(selector, 'padding-inline') ?? declared(selector, 'padding')!.split(/\s+/)[1]!;
    assert.equal(px(pad) % 4, 0, `${selector}: ${pad}`);
  }
});

test('stacked cards keep 32px between them', () => {
  for (const selector of ['.glim-signin-tile', '.glim-fortress']) assert.equal(declared(selector, 'gap'), 'var(--space-12)', selector);
});
