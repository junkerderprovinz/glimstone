import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { splitQuestion } from '../src/dialog.ts';
import { TOUR_SPOTLIGHT_GAP, TOUR_TEXT, tourDots, tourSpotlightRadius, tourText } from '../src/tour.ts';
import { de } from '../src/componentLocales/de.ts';
import { restTimer, tooltipClosed, tooltipDelay, TOOLTIP_DELAY_MS, TOOLTIP_SKIP_MS } from '../src/tipBubble.ts';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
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

test('a card action stands centred on the top edge at the end, on the card fill', () => {
  assert.equal(declared('.glim-panel-action', 'position'), 'absolute');
  assert.equal(declared('.glim-panel-action', 'top'), '0');
  assert.equal(declared('.glim-panel-action', 'inset-inline-end'), 'var(--space-8)');
  assert.equal(declared('.glim-panel-action', 'translate'), '0 -50%');
  assert.equal(declared('.glim-panel-action', 'background-color'), 'var(--stone-surface)');
});

test('the notch comes in two steps: a window and a card', () => {
  assert.equal(declared('.glim-badge--heading', '--badge-h'), '22px');
  assert.equal(declared(':is(.glim-window-title, .glim-modal-title) .glim-badge--heading', '--badge-h'), '28px');
  assert.equal(declared(':is(.glim-window-title, .glim-modal-title) .glim-badge--heading', 'font-size'), 'var(--text-subline)');
});

test('a sub-card lies on its card with no surface of its own, under a plain title at the section size', () => {
  for (const prop of ['background-color', 'border-radius', 'box-shadow', 'padding']) assert.equal(declared('.glim-subcard', prop), '', prop);
  assert.equal(declared('.glim-subcard-title', 'font-size'), 'var(--text-section)');
  assert.equal(declared('.glim-subcard-title', 'font-weight'), '600');
  assert.doesNotMatch(css, /\.glim-subcard[^{]*\.glim-badge/);
});

test('windows come in four widths', () => {
  assert.equal(declared('.glim-modal-card.glim-window--small', 'max-width'), '25rem');
  assert.equal(declared('.glim-window', 'max-width'), '35rem');
  assert.equal(declared('.glim-window--large', 'max-width'), '45rem');
  assert.equal(declared('.glim-window--wide', 'max-width'), '60rem');
});

test('a window holds its content 24px in from its sides, 20px on a phone', () => {
  assert.match(css, /\.glim-modal-body \{[^}]*padding-inline: var\(--space-10\);/);
  assert.match(css, /@media \(max-width: 640px\) \{\s*\.glim-modal-body \{ padding-inline: var\(--space-9\); \}/);
});

test('a confirmation leads with its question in the text colour and keeps the rest quiet', () => {
  assert.equal(declared('.glim-modal-question', 'color'), 'var(--stone-text)');
  assert.equal(declared('.glim-modal-question', 'font-size'), 'var(--text-title)');
  assert.equal(declared('.glim-modal-question', 'font-weight'), 'var(--font-weight-strong)');
  assert.equal(declared('.glim-modal-question + .glim-modal-text', 'color'), 'var(--stone-text-muted)');
  assert.equal(declared('.glim-modal-question + .glim-modal-text', 'font-size'), 'var(--text-body)');
});

test('a message splits after the question that ends its first sentence', () => {
  assert.deepEqual(splitQuestion('Delete 3 snapshots? They cannot be brought back.'), { question: 'Delete 3 snapshots?', detail: 'They cannot be brought back.' });
  assert.deepEqual(splitQuestion('Remove the target.'), { question: 'Remove the target.', detail: '' });
  assert.deepEqual(splitQuestion('¿Borrar? No se puede deshacer.'), { question: '¿Borrar?', detail: 'No se puede deshacer.' });
  assert.deepEqual(splitQuestion('Is "a?b" right'), { question: 'Is "a?b" right', detail: '' });
});

test('a menu bar word is a quiet 30px row, and the open one stands on the menu surface', () => {
  assert.equal(declared('.glim-menubar-item', 'height'), '1.875rem');
  assert.equal(declared('.glim-menubar-item', 'font-size'), 'var(--text-body)');
  assert.equal(declared('.glim-menubar-item', 'padding-inline'), 'var(--space-5)');
  assert.equal(declared('.glim-menubar-item:hover:not([aria-expanded="true"])', 'background-color'), 'var(--hover)');
  assert.equal(declared('.glim-menubar-item[aria-expanded="true"]', 'background-color'), 'var(--surface-overlay)');
  assert.equal(declared('.glim-menubar-item[aria-expanded="true"]', 'box-shadow'), 'var(--elevation-control)');
});

test('a tooltip waits for the pointer to rest, and the next one comes at once', () => {
  assert.equal(TOOLTIP_DELAY_MS, 500);
  tooltipClosed(10_000);
  assert.equal(tooltipDelay(10_000 + TOOLTIP_SKIP_MS - 1), 0);
  assert.equal(tooltipDelay(10_000 + TOOLTIP_SKIP_MS + 1), TOOLTIP_DELAY_MS);
});

test('a rest timer opens a tooltip after the delay and an info bubble at once', async () => {
  tooltipClosed(-Infinity);
  const opened: string[] = [];
  const info = restTimer('info');
  info.rest(() => opened.push('info'));
  assert.deepEqual(opened, ['info']);
  const tip = restTimer('tip', 20);
  tip.rest(() => opened.push('tip'));
  assert.deepEqual(opened, ['info']);
  await new Promise((done) => setTimeout(done, 40));
  assert.deepEqual(opened, ['info', 'tip']);
  const left = restTimer('tip', 20);
  left.rest(() => opened.push('left'));
  left.cancel();
  await new Promise((done) => setTimeout(done, 40));
  assert.deepEqual(opened, ['info', 'tip']);
});

test('a tooltip is small and inverted, an info bubble roomy on the floating surface', () => {
  assert.equal(declared('.glim-bubble--tip', 'background-color'), 'var(--stone-text)');
  assert.equal(declared('.glim-bubble--tip', 'color'), 'var(--stone-ground)');
  assert.equal(declared('.glim-bubble--tip', 'box-shadow'), 'var(--elevation-notch)');
  assert.equal(declared('.glim-bubble--tip', 'max-width'), '15rem');
  assert.equal(declared('.glim-bubble--tip::before', 'display'), 'none');
  assert.equal(declared('.glim-bubble--info', 'max-width'), '18rem');
  assert.equal(declared('.glim-bubble--info', 'font-size'), 'var(--text-subline)');
  assert.equal(declared('.glim-bubble', 'background-color'), 'var(--surface-overlay)');
});

test('a dim selector tile keeps its words readable: only its glyph steps back, nothing turns see-through', () => {
  assert.equal(declared('.glim-sel-tile--dim', 'opacity'), '');
  assert.equal(declared('.glim-sel-tile--dim:not(.glim-active) > svg', 'color'), 'var(--stone-text-muted)');
});

test('the fortress card falls back to the secondary text ink outside a host theme', () => {
  const card = readFileSync(new URL('../vanilla/fortress-card.css', import.meta.url), 'utf8');
  assert.match(card, /--fc-dim: var\(--alt-text-color, var\(--stone-text-sub, #8d8d8d\)\);/);
});

test('a done step is a neutral disc with the accent tick, and its connector fills behind it', () => {
  assert.equal(declared('.glim-steps-indicator[data-complete]', 'color'), 'var(--accent-ink)');
  assert.equal(declared('.glim-steps-indicator:not([data-complete], [data-current])', 'background-color'), 'transparent');
  assert.equal(declared('.glim-steps-separator', 'height'), '2px');
  assert.equal(declared('.glim-steps-item[data-complete] .glim-steps-separator', 'background-size'), '100% 100%, auto');
  assert.match(css, /\.glim-steps-separator \{[^}]*transition: background-size var\(--motion-page-dur\)/);
});

test('a scroll area fades its content only toward an edge it scrolls on to', () => {
  assert.match(declared('.glim-scroll-viewport', 'mask-image'), /var\(--glim-fade-top\).*var\(--glim-fade-bottom\)/);
  assert.equal(declared('.glim-scroll-viewport[data-overflow-y]:not([data-at-top])', '--glim-fade-top'), 'var(--space-10)');
  assert.equal(declared('.glim-scroll-viewport[data-overflow-y]:not([data-at-bottom])', '--glim-fade-bottom'), 'var(--space-10)');
});

test('a badge and a pill share one status table: a wash and an ink, with no dot', () => {
  for (const tone of ['ok', 'fail']) {
    assert.equal(declared(`:is(.glim-badge--${tone}, .glim-pill--${tone})`, 'background-color'), `var(--status-${tone}-bg)`);
    assert.equal(declared(`:is(.glim-badge--${tone}, .glim-pill--${tone})`, 'color'), `var(--status-${tone}-text)`);
  }
  assert.equal(declared(':is(.glim-badge--warn, .glim-pill--warn)', 'background-color'), 'var(--status-warn-bg-strong)');
  assert.doesNotMatch(css, /\.glim-(badge|pill)--(ok|warn|fail|active|state)[^{]*::before/);
  assert.equal(declared('.glim-pill', 'height'), '1.25rem');
});

test('the donation QR code is 15rem on a tall window and never smaller than a camera reads', () => {
  assert.equal(declared('.glim-give-qr', 'width'), 'clamp(8rem, 100vh - var(--give-rest, 38.5rem), 15rem)');
  assert.equal(declared('.glim-give-qr', 'max-width'), '100%');
});

test('a lone fortress card takes the whole row', () => {
  assert.match(declared('.glim-fortress-grid', 'grid-template-columns'), /^repeat\(auto-fit,/);
});

test('a tour spotlight stands 6px off its target and rounds by the same', () => {
  assert.equal(TOUR_SPOTLIGHT_GAP, 6);
  assert.equal(tourSpotlightRadius(8), 14);
  assert.deepEqual(tourDots(3, 1), [false, true, false]);
  assert.match(css, /\.glim-tour-spotlight \{[^}]*box-shadow: 0 0 0 2px var\(--accent\), 0 0 0 6px color-mix/);
  assert.equal(declared('.glim-tour-dot[data-current]', 'width'), 'var(--space-8)');
  assert.match(css, /\.glim-tour-spotlight \{[^}]*transition: left calc\(var\(--motion-page-dur\) \* 1\.6\)/);
});

test('a tour can be skipped, in its own words in every language', () => {
  assert.equal(TOUR_TEXT.skip, 'Skip');
  assert.equal(tourText(de.tour, 'de').skip, 'Überspringen');
});
