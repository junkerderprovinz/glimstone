import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const css = read('tokens.css');
const tailwind = read('tailwind-theme.css');

// The innermost rules whose selector the pointer has to be over, and the
// options a list marks with data-highlighted while the pointer or the arrow keys
// rest on them.
const hovered = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selector: selector!.trim().replace(/\s+/g, ' '), body: body! }))
  .filter(({ selector }) => /:hover|\[data-highlighted\]/.test(selector.replace(/:not\([^()]*\)/g, '')));

const declared = (body: string, property: RegExp) => [...body.matchAll(new RegExp(`(?<![\\w-])(?:${property.source})\\s*:\\s*([^;]+);`, 'g'))].map((m) => m[1]!.trim());

// The hover ground, its raised step for what rests on surface3, and the grounds that come from the accent, from a
// rainbow position, from a brand tile or from a state hue, each of which the
// hover is allowed to light. A field keeps its own neutral steps (rule 14).
const LIT = /var\(--(hover(?:-raised)?|accent[\w-]*|item-hue[\w-]*|tile|status-[\w-]+|field-hover)\)/;

// The system colours a forced-colors rule paints with.
const SYSTEM = /^(Highlight|HighlightText|ButtonFace|ButtonText|Canvas|CanvasText|LinkText|GrayText|SelectedItem)$/;

// A chip's dismiss control takes the pill's own ink, accent or neutral, so on
// an accent chip an accent wash would vanish.
const OWN_INK = new Set(['.glim-btn-chip:hover:not(:disabled)']);

test('the stylesheet has hover rules to check', () => {
  assert.ok(hovered.length > 40, String(hovered.length));
});

test('every hover in the stylesheet lights its ground with the accent', () => {
  const grey = hovered.flatMap(({ selector, body }) =>
    declared(body, /background(?:-color)?/)
      .filter((value) => value !== 'transparent' && !SYSTEM.test(value) && !LIT.test(value) && !OWN_INK.has(selector))
      .map((value) => `${selector}: ${value}`),
  );
  assert.deepEqual(grey, []);
});

test('a control without a ground of its own takes the accent ink under the pointer', () => {
  const grey = hovered
    .filter(({ body }) => declared(body, /background(?:-color)?/).length === 0)
    .flatMap(({ selector, body }) => declared(body, /color/).filter((v) => /var\(--stone-/.test(v)).map((v) => `${selector}: ${v}`));
  assert.deepEqual(grey, []);
});

test('every Tailwind colour a rainbow position owns is declared again inside it', () => {
  const owned = new Set([...css.matchAll(/\[data-rainbow\] \.glim-hue \{([^}]*)\}/g)].flatMap(([, body]) => [...body!.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]!)));
  const theme = tailwind.match(/@theme \{([^}]*)\}/)?.[1] ?? '';
  const position = tailwind.match(/\[data-rainbow\] \.glim-hue \{([^}]*)\}/)?.[1] ?? '';
  const missing = [...theme.matchAll(/(--color-[\w-]+): var\((--[\w-]+)\);/g)]
    .filter(([, , from]) => owned.has(from!))
    .map(([, name]) => name!)
    .filter((name) => !position.includes(`${name}:`));
  assert.ok(owned.has('--hover-raised') && owned.has('--accent-raised'), [...owned].join(' '));
  assert.deepEqual(missing, []);
});

test('the raised accent fill has a Tailwind name beside the accent hover', () => {
  assert.match(tailwind, /--color-accentHover: var\(--accent-hover\);/);
  assert.match(tailwind, /--color-accentRaised: var\(--accent-raised\);/);
});

test('the Tailwind hover colour takes a rainbow position\'s hue', () => {
  const position = tailwind.match(/\[data-rainbow\] \.glim-hue \{([^}]*)\}/)?.[1] ?? '';
  assert.match(tailwind, /--color-hover: var\(--hover\);/);
  assert.match(position, /--color-hover: var\(--hover\);/);
});

// Rule 21: whatever lights up with a glyph lights the glyph in the accent too,
// so a glyph that rests in the accent would have nothing left to show. A lit
// dropdown entry is filled with the accent, so its glyph takes the fill's ink.
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, s, body]) => ({ selector: s!.trim().replace(/\s+/g, ' '), body: body! }));
const ruleFor = (selector: string) => rules.find((r) => r.selector.startsWith(selector))?.body ?? '';

test('a menu row, a list option and a tree row rest their glyph grey and light it', () => {
  for (const [resting, reached, ink] of [
    ['.glim-menu-glyph', '.glim-menu-item--current > .glim-menu-glyph', /(?<![\w-])color:\s*var\(--accent-glyph-lit\)/],
    ['.glim-select-item .glim-select-glyph', '.glim-select-item[data-highlighted]:not([data-disabled]) :is(.glim-select-glyph', /(?<![\w-])color:\s*inherit/],
    ['.glim-tree-glyph', '.glim-tree-row:not([aria-selected="true"]):is(:hover, :focus-visible) > .glim-tree-glyph', /(?<![\w-])color:\s*var\(--accent-glyph-lit\)/],
  ] as const) {
    assert.match(rules.find((r) => r.selector === resting)?.body ?? '', /(?<![\w-])color:\s*var\(--stone-text-muted\)/, resting);
    assert.match(ruleFor(reached), ink, reached);
  }
});

test('a dropdown entry under the pointer or the keys fills with the accent', () => {
  for (const selector of [
    '.glim-menu-item:not(:disabled):is(:hover, [aria-expanded="true"]), .glim-menu:not([data-pointer])',
    '.glim-select-item[data-highlighted]:not([data-disabled])',
    '.glim-select-content--menu .glim-menu-item[data-highlighted]',
  ]) {
    const body = ruleFor(selector);
    assert.match(body, /background-color:\s*var\(--accent-raised\);/, selector);
    assert.match(body, /(?<![\w-])color:\s*var\(--accent-contrast\);/, selector);
  }
});

test('a selector segment that is not chosen lights its glyph in the accent', () => {
  assert.match(css, /\.glim-sel-seg:not\(\.glim-active, :disabled\):is\(:hover, :focus-visible\) > svg,[^{]*\{\s*color: var\(--accent-glyph-lit\);/);
});

// On the light ramp the hover and the accent's wash stand about as light as
// the clean accent, which a glyph on them would vanish into.
test('a glyph that lights up, or stands on the accent\'s wash, takes the lit glyph', () => {
  const lighting = rules.filter(({ selector, body }) => /:hover|:focus-visible|:focus-within|aria-pressed|--current|data-dragging/.test(selector) && /(?<![\w-])color:\s*var\(--accent-glyph\)/.test(body));
  assert.deepEqual(lighting.map((r) => r.selector), []);
  for (const selector of ['.glim-icon-btn[aria-pressed="true"]', '.glim-backup-lock', '.glim-upload-drop[data-dragging] > svg', '.glim-menu-tick']) {
    assert.match(rules.find((r) => r.selector === selector)?.body ?? '', /(?<![\w-])color:\s*var\(--accent-glyph-lit\)/, selector);
  }
  assert.match(css, /\.glim-btn-bare \{\s*--btn-tint: var\(--accent-glyph-lit\);/);
});

test('an empty state inside a card keeps one low height', () => {
  const nested = css.match(/\.glim-empty:not\(\.glim-card\) \{([^}]*)\}/)?.[1] ?? '';
  assert.match(nested, /min-height:\s*3\.625rem/);
  assert.doesNotMatch(nested, /(?<![\w-])height:/);
});
