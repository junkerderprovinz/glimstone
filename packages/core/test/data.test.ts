import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { listRowStatus } from '../src/listRow.ts';
import { TOAST_MARKS } from '../src/marks.ts';
import { meterFigure } from '../src/meter.ts';
import { skeletonRowView } from '../src/busy.ts';

// The plain values at the end are for browsers without relative colours (relativeColour.test.ts).
const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').split('@supports not (color: oklch(from')[0]!.replace(/\/\*[\s\S]*?\*\//g, '');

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

test('a settled row shows a dot, a warning or a failure the mark of its state', () => {
  assert.deepEqual(listRowStatus('ok'), { mark: undefined });
  assert.deepEqual(listRowStatus('warn'), { mark: TOAST_MARKS.warn });
  assert.deepEqual(listRowStatus('fail'), { mark: TOAST_MARKS.fail });
});

test('a running row shows a dot in the accent that pulses, a resting one a quiet dot', () => {
  assert.deepEqual(listRowStatus('active'), { mark: undefined, live: true });
  assert.deepEqual(listRowStatus('idle'), { mark: undefined });
  assert.equal(declared('.glim-list-row-status[data-tone="active"] > .glim-status-dot', 'background-color'), 'var(--accent)');
  assert.equal(declared('.glim-list-row-status[data-tone="idle"] > .glim-status-dot', 'background-color'), 'var(--stone-text-muted)');
});

test('a narrow row moves its badges and its status to a line of their own instead of hiding them', () => {
  const narrow = css.match(/@container list-row \(max-width: 30rem\) \{([\s\S]*?)\n  \}/)![1]!;
  assert.doesNotMatch(narrow, /display: none/);
  assert.match(narrow, /\.glim-list-row-facts \{[^}]*order: 1;[^}]*flex-basis: 100%/);
  assert.equal(declared('.glim-list-row', 'flex-wrap'), 'wrap');
  assert.match(css, /\n  \.glim-list-row-facts \{ display: contents; \}/);
});

test('a row keeps its figures in a column of fixed width at its end', () => {
  assert.equal(declared('.glim-list-row-value', 'width'), 'var(--list-value-w)');
  assert.equal(declared('.glim-list-row-value', 'text-align'), 'end');
  assert.equal(declared('.glim-list-row-value', 'flex'), 'none');
  assert.match(declared('.glim-list-row-value', 'font-variant-numeric'), /tabular-nums/);
});

test('a unit stands a step smaller and quieter than its figure, without a box', () => {
  assert.equal(declared(':is(.glim-list-row-value, .glim-pill.glim-num) small', 'font-size'), 'var(--text-meta)');
  assert.equal(declared(':is(.glim-list-row-value, .glim-pill.glim-num) small', 'color'), 'var(--stone-text-muted)');
  assert.equal(declared('.glim-pill.glim-num', 'background'), 'none');
  assert.equal(declared('.glim-pill.glim-num', 'padding'), '0');
});

test('a status stands in neutral words beside a mark in the state colour', () => {
  assert.equal(declared('.glim-list-row-status', 'color'), 'var(--stone-text-sub)');
  assert.equal(declared('.glim-list-row-status[data-tone="fail"] > .glim-status-mark', 'color'), 'var(--status-fail-solid)');
  assert.equal(declared('.glim-list-row-status[data-tone="warn"] > .glim-status-mark', 'color'), 'var(--status-warn-solid)');
  assert.equal(declared('.glim-status-dot', 'background-color'), 'var(--status-ok-solid)');
});

test('a meter says its level: the app\'s words, else the percentage, nothing while it reads', () => {
  assert.equal(meterFigure(null), '');
  assert.equal(meterFigure(42, '1.4 / 2 TB'), '1.4 / 2 TB');
  assert.equal(meterFigure(42), new Intl.NumberFormat(undefined, { style: 'percent' }).format(0.42));
});

test('an avatar wears a soft wash of its tone with the initials in the same tone', () => {
  assert.equal(declared('.glim-avatar--toned', 'background-color'), 'color-mix(in oklab, var(--avatar-tone) 18%, var(--stone-surface))');
  assert.match(declared('.glim-avatar--toned', 'color'), /oklch\(from var\(--avatar-tone\)/);
});

test('every font size in the stylesheet is a step of the type scale, but for the name on a sign-in screen', () => {
  const off = [...css.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1]!.trim()).filter((v) => !/^(var\(--text-[a-z]+\)|inherit|0)$/.test(v));
  // A brand wordmark is outside the scale.
  assert.deepEqual(off, [declared('.glim-signin[data-scene] .glim-signin-name', 'font-size')]);
});

test('a card speaks in one row style: the name 14/500 and what explains it 13px under it', () => {
  assert.equal(declared('.glim-version-part', 'font-size'), 'var(--text-body)');
  assert.equal(declared('.glim-version-part', 'font-weight'), 'var(--font-weight-medium)');
  assert.equal(declared('.glim-version-app', 'font-weight'), 'var(--font-weight-medium)');
  assert.equal(declared('.glim-list-row-meta', 'font-size'), 'var(--text-subline)');
});

test('the stylesheet styles no licence on a version row', () => {
  assert.doesNotMatch(css, /glim-version-license/);
});

test('an update waiting is news, not a fault: its line stays neutral', () => {
  assert.equal(declared('.glim-version-state[data-tone="warn"] .glim-version-line', 'color'), 'var(--stone-text-sub)');
});

test('a skeleton row takes the real row\'s measures: the glyph inside the tile, bars at cap height, room for the value and the buttons', () => {
  const view = skeletonRowView({ value: true, actions: 2 });
  assert.equal(view.value, true);
  assert.equal(view.style?.['--skeleton-actions'], '2');
  assert.equal(skeletonRowView({}).value, false);
  assert.equal(declared('.glim-skeleton-tile', 'padding'), 'var(--space-3)');
  assert.equal(declared(':is(.glim-skeleton-name, .glim-skeleton-value)', 'height'), '11px');
  assert.equal(declared('.glim-skeleton-badge', 'height'), '1.25rem');
  assert.match(declared('.glim-skeleton-actions', 'width'), /var\(--skeleton-actions, 1\) \* var\(--btn-h\)/);
});

test('the busy ring keeps its gradient arcs in a Windows contrast theme, drawn in the text colour', () => {
  assert.equal(declared('.glim-busy-ring', 'forced-color-adjust'), 'none');
  assert.equal(declared('.glim-busy-ring', 'color'), 'CanvasText');
  assert.equal(declared('.glim-btn-glyph > .glim-busy-ring', 'color'), 'currentColor');
});

test('a disabled control has colours of its own instead of turning see-through', () => {
  const ink = 'color-mix(in oklab, var(--stone-text) 38%, transparent)';
  for (const sel of ['.glim-btn:disabled', '.glim-badge-action:disabled', '.glim-sel-seg:disabled', '.glim-menu-item:disabled', '.glim-icon-btn:disabled', '.glim-select-content--menu .glim-menu-item[data-disabled]']) {
    assert.equal(declared(sel, 'opacity'), '', sel);
    assert.equal(declared(sel, 'color'), ink, sel);
  }
  assert.equal(declared('.glim-btn:disabled', 'background-color'), 'light-dark(rgb(0 0 0 / 0.05), rgb(255 255 255 / 0.06))');
});

test('a disabled accent button stays grey in a Windows contrast theme', () => {
  const highlighted = rules.filter((r) => r.body.includes('HighlightText') && r.selectors.some((s) => s.includes('.glim-btn--accent')));
  assert.ok(highlighted.length > 0);
  for (const r of highlighted) assert.ok(r.selectors.some((s) => s.includes('.glim-btn--accent:not(:disabled)')), r.selectors.join(', '));
});

test('a disabled button keeps its wash under the pointer', () => {
  for (const tone of ['accent', 'neutral', 'subtle', 'ok', 'danger', 'warn']) {
    assert.equal(declared(`.glim-btn--${tone}:hover`, 'background-color'), '', tone);
    assert.notEqual(declared(`.glim-btn--${tone}:not(:disabled):hover`, 'background-color'), '', tone);
  }
});

test('a glyph takes one of three sizes: 14 beside small text, 16 beside body text, 20 in the rail and a tile', () => {
  assert.equal(declared('.glim-info-icon', 'width'), 'var(--glyph-s)');
  assert.equal(declared('.glim-info-icon svg', 'width'), 'var(--glyph-s)');
  assert.equal(declared('.glim-list-row-tile > svg', 'width'), 'var(--glyph-m)');
  assert.equal(declared('.glim-menu-glyph', 'width'), 'var(--glyph-m)');
  assert.equal(declared('.glim-icon-btn > svg', 'width'), 'var(--glyph-m)');
  assert.equal(declared(':is(.glim-nav-row, .glim-nav-row-main) > svg', 'width'), 'var(--glyph-l)');
  assert.equal(declared('.glim-empty-glyph svg', 'width'), 'var(--glyph-l)');
  assert.equal(declared('.glim-empty-glyph', 'opacity'), '');
});

test('an empty state is quiet: its glyph stands bare, and the glyph and the title take the muted ink', () => {
  for (const property of ['background', 'background-color', 'border-radius', 'box-shadow']) {
    assert.equal(declared('.glim-empty-glyph', property), '', property);
  }
  assert.equal(declared('.glim-empty-glyph', 'color'), 'var(--stone-text-muted)');
  assert.equal(declared('.glim-empty-title', 'color'), 'var(--stone-text-muted)');
});

test('the buttons of an empty card take a line of their own in a card too narrow for the title beside them', () => {
  const card = '.glim-panel:has(.glim-empty:not(.glim-card) + .glim-empty-foot:last-child)';
  assert.equal(declared(card, 'container'), 'empty-card / inline-size');
  const narrow = css.match(/@container empty-card \(width < 40rem\) \{([\s\S]*?)\n    \}/)![1]!;
  assert.match(narrow, /\.glim-empty-foot:last-child \{ grid-row: 2; \}/);
});

test('the line under a repeated password stands at the end of the row, as the one under the password does', () => {
  assert.equal(declared('.glim-field-row > .glim-secret-confirm .glim-field-error', 'justify-content'), declared('.glim-field-row > .glim-field-error', 'justify-content'));
});

test('a card that fills drops the layout of the empty one in a WebKit that keeps a stale :has()', () => {
  const layout = css.match(/@media \(min-width: 40rem\) \{\n    \.glim-empty:not\(\.glim-card\) ~ \.glim-empty-foot[\s\S]*?\n  \}/)![0];
  const shapes = layout.split('\n').filter((line) => line.includes(':first-child + '));
  assert.equal(shapes.length, 10);
  for (const shape of shapes) assert.match(shape, /:not\(:has\(> .*:not\(.*\.glim-empty:not\(\.glim-card\).*\)\)\)[,{ ]*$/, shape);
});

test('an (i) takes the shape engine\'s corner, filled in the filled set and a ring in the line set', () => {
  assert.equal(declared('.glim-info-icon', 'border-radius'), 'calc(var(--radius-control) / 2)');
  assert.equal(declared('.glim-info-icon', 'overflow'), 'hidden');
  assert.equal(declared(':root[data-glyphs="line"] .glim-info-icon', 'border'), '1.25px solid currentColor');
});

test('an (i) beside a name centres on the x-height, where the eye reads the line', () => {
  assert.equal(declared(':is(.glim-list-row-name, .glim-version-part) > .glim-info-icon', 'margin-block-end'), 'calc((1ex - var(--glyph-s)) / 2)');
});

test("the coins and networks to give in are drawn as buttons, with the neutral button's fill and edge", () => {
  for (const tile of ['.glim-give-coin', '.glim-give-network']) {
    assert.equal(declared(tile, 'background-color'), 'var(--stone-surface3)', tile);
    assert.equal(declared(tile, 'box-shadow'), 'var(--elevation-control)', tile);
    assert.equal(declared(`${tile}.glim-active`, 'background-image'), 'var(--light-sheen)', tile);
    assert.equal(declared(`${tile}.glim-active`, 'box-shadow'), 'var(--elevation-accent), var(--light-halo)', tile);
  }
  assert.equal(declared('.glim-give-coin:not(.glim-active, .glim-brand-tile):hover', 'background-color'), 'var(--hover-raised)');
  assert.equal(declared('.glim-give-network:not(.glim-active):hover', 'background-color'), 'var(--hover-raised)');
});

test("a chosen network of a coin with a colour of its own wears that colour, as the chosen coin does", () => {
  const coin = '.glim-give-coin--own.glim-active';
  const network = '.glim-give-network--own.glim-active';
  assert.equal(declared(network, 'background-color'), 'var(--tile)');
  for (const property of ['background-color', 'box-shadow', 'color']) {
    assert.equal(declared(network, property), declared(coin, property), property);
  }
});

test('a colour somebody mixed shows on its item with the rainbow look off and in reactive mode too', () => {
  const own = ':root :is(.glim-hue-own, .glim-hue-own .glim-hue)';
  assert.equal(declared(own, '--accent'), 'var(--item-hue)');
  assert.equal(declared(own, '--accent-glyph'), 'var(--item-hue-glyph)');
  assert.equal(declared(own, '--focus-ring'), 'var(--item-hue-ring)');
  assert.match(declared(own, '--hover'), /var\(--accent\)/);
  assert.equal(declared(':root .glim-tint.glim-hue-own', 'box-shadow'), 'inset 0 0 0 999px var(--item-hue-wash)');
});

test('an item that takes the carried one rings in its own hue, and the carried one fades over it', () => {
  assert.equal(declared('.glim-drag-target', 'outline'), '2px solid var(--item-hue-ring, var(--focus-ring))');
  assert.equal(declared('.glim-drag-lift.glim-drag-onto', 'opacity'), '0.45');
});

test('a group heading is the top of its card, with the name in the notch and run and the menu at the end of its line', () => {
  assert.equal(declared('.glim-list-group-head > .glim-list-group-name', 'translate'), '0 -50%');
  assert.equal(declared('.glim-list-group-end', 'margin-inline-start'), 'auto');
  assert.equal(declared('.glim-list-group-head', 'cursor'), 'grab');
  assert.equal(declared('.glim-list-group-state[data-state="failed"]', 'color'), 'var(--status-fail-text)');
  assert.equal(declared('.glim-list-group-head[data-folded] .glim-list-group-fold svg', 'rotate'), '-90deg');
});

test('the colour row draws each choice as a disc, ringed in body ink once chosen', () => {
  assert.equal(declared('.glim-hue-disc', 'border-radius'), 'var(--radius-pill)');
  assert.equal(declared('.glim-hue-disc:is([aria-checked="true"], [aria-pressed="true"])', 'border-color'), 'var(--stone-text)');
});
