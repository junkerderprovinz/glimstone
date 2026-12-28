import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { segmentFit } from '../src/segmentLayout.ts';
import { segmentView, selectorFlex, selectorView, tabSlideDir, type SegmentInput, type SelectorInput } from '../src/selector.ts';

const GAP = 4;

test('pinned segments that fit side by side keep their pinned width', () => {
  assert.deepEqual(segmentFit(620, 200, [120, 150, 180], GAP, null, false), { fit: 'even', cut: [false, false, false] });
});

test('a strip too narrow for its pinned widths stays on one row, sized by its labels', () => {
  assert.equal(segmentFit(360, 200, [100, 110, 120], GAP, null, false).fit, 'content');
});

test('a label longer than the pinned width sizes the row by labels instead of breaking', () => {
  assert.equal(segmentFit(900, 200, [90, 260, 90], GAP, null, false).fit, 'content');
});

test('a hugging strip whose labels fit keeps them', () => {
  assert.equal(segmentFit(400, null, [80, 90, 100], GAP, null, false).fit, 'content');
});

test('a strip with a glyph on every segment drops the glyphs first and keeps its words', () => {
  assert.deepEqual(segmentFit(400, 200, [140, 150, 160], GAP, [110, 120, 130], false), { fit: 'words', cut: [false, false, false] });
});

test('a strip whose words do not fit alone either shows its glyphs', () => {
  assert.deepEqual(segmentFit(300, 200, [140, 150, 160], GAP, [110, 120, 130], false), { fit: 'squeezed', cut: [false, false, false] });
});

test('a strip without glyphs for every segment shares the row evenly and cuts only the labels too long for a share', () => {
  // (300 - 2 * 4) / 3 leaves each segment 97.33px.
  assert.deepEqual(segmentFit(300, 200, [60, 150, 97], GAP, null, false), { fit: 'truncated', cut: [false, true, false] });
});

test('a strip of one whose labels do not fit becomes a list rather than cutting them', () => {
  assert.deepEqual(segmentFit(300, 200, [60, 150, 97], GAP, null, true), { fit: 'list', cut: [false, false, false] });
});

test('a strip with glyphs on every segment drops to them before it becomes a list', () => {
  assert.equal(segmentFit(300, 200, [140, 150, 160], GAP, [110, 120, 130], true).fit, 'squeezed');
});

test('a strip whose labels fit together never becomes a list', () => {
  assert.equal(segmentFit(360, 200, [100, 110, 120], GAP, null, true).fit, 'content');
});

test('a row that fits to the pixel is not cut short by clientWidth rounding', () => {
  assert.equal(segmentFit(299, null, [100, 100, 99.6], 0, null, false).fit, 'content');
});

function strip(over: Partial<SelectorInput> = {}) {
  return selectorView({
    mode: 'textGlyph',
    select: 'one',
    activation: 'manual',
    orientation: 'horizontal',
    size: 'md',
    variant: 'well',
    equalWidth: false,
    hue: false,
    wide: true,
    items: [
      { hasGlyph: true, iconOnly: false },
      { hasGlyph: true, iconOnly: false },
    ],
    ...over,
  });
}

test('every horizontal strip with glyphs on every segment may squeeze to them', () => {
  assert.equal(strip().canSqueeze, true);
  assert.equal(strip({ equalWidth: true }).canSqueeze, true);
  assert.equal(strip({ mode: 'text' }).canSqueeze, false);
  assert.equal(strip({ items: [{ hasGlyph: true, iconOnly: false }, { hasGlyph: false, iconOnly: false }] }).canSqueeze, false);
});

test('only a horizontal strip that picks one value may become a list', () => {
  assert.equal(strip().canList, true);
  assert.equal(strip({ activation: 'auto' }).canList, true);
  assert.equal(strip({ select: 'many' }).canList, false);
  assert.equal(strip({ orientation: 'vertical' }).canList, false);
});

test('the styles never wrap the track', () => {
  for (const fit of ['even', 'content', 'words', 'squeezed', 'list', 'truncated'] as const) {
    const { segment, track } = selectorFlex({ fit, pinned: 200, hug: 0, gives: false, cut: [false, false] });
    assert.equal(segment.flexWrap, undefined);
    assert.equal(track.flexWrap, undefined);
  }
});

test('pinned segments hold the pinned width only while they fit at it', () => {
  const even = selectorFlex({ fit: 'even', pinned: 140, hug: 288, gives: false, cut: [] });
  const content = selectorFlex({ fit: 'content', pinned: 140, hug: 250, gives: false, cut: [] });
  assert.equal(even.segment.flex, '1 0 140px');
  assert.equal(content.segment.flex, '1 0 auto');
});

test('segments without their glyphs are as wide as their words', () => {
  assert.equal(selectorFlex({ fit: 'words', pinned: 140, hug: 250, gives: false, cut: [] }).segment.flex, '1 0 auto');
});

test('squeezed and truncated segments share the row evenly', () => {
  for (const fit of ['squeezed', 'truncated'] as const) {
    const { segment } = selectorFlex({ fit, pinned: 200, hug: 0, gives: false, cut: [] });
    assert.equal(segment.flex, '1 1 0');
    assert.equal(segment.minWidth, '0');
  }
});

test('a track shown as a dropdown takes its box', () => {
  assert.equal(selectorFlex({ fit: 'list', pinned: 0, hug: 0, gives: false, cut: [] }).track.width, '100%');
});

test('a track ends where its segments do while they fit and takes its box once they do not', () => {
  for (const fit of ['even', 'content', 'words', 'squeezed'] as const) {
    assert.deepEqual(selectorFlex({ fit, pinned: 100, hug: 312, gives: false, cut: [] }).track, { width: '100%', maxWidth: '312px' });
  }
  assert.equal(selectorFlex({ fit: 'truncated', pinned: 0, hug: 0, gives: false, cut: [] }).track.width, '100%');
});

test('a track in a box sized by its content gives the box its width', () => {
  assert.deepEqual(selectorFlex({ fit: 'content', pinned: 0, hug: 312, gives: true, cut: [] }).track, { width: '312px' });
});

test('a track that has not been measured keeps its own style', () => {
  assert.deepEqual(selectorFlex(null).track, {});
});

function segment(over: Partial<SegmentInput> = {}) {
  return segmentView({
    strip: strip({ mode: 'text' }),
    orientation: 'horizontal',
    size: 'md',
    variant: 'well',
    equalWidth: true,
    buttonHeight: false,
    hue: false,
    index: 0,
    label: 'Closed in the last 30 days',
    hasGlyph: false,
    iconOnly: false,
    on: false,
    disabled: false,
    squeezed: false,
    cut: false,
    ...over,
  });
}

test('a label cut short keeps its full text in the tooltip', () => {
  const view = segment({ cut: true });
  assert.equal(view.tip, 'Closed in the last 30 days');
  assert.equal(view.labelClass, 'glim-sel-label');
});

test('a label that fits shows no tooltip of itself', () => {
  assert.equal(segment().tip, undefined);
});

test('a pinned label stays on one line', () => {
  assert.equal(segment().labelClass, 'glim-sel-label');
});

test('the stylesheet lets no horizontal selector wrap its track or its labels', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selector, body]) => ({ selector: selector.replace(/\/\*[\s\S]*?\*\//g, '').trim(), body }))
    .filter(({ selector }) => /\.glim-sel(?:--[\w-]+|-seg[\w-]*|-label[\w-]*)?(?![\w-])/.test(selector));
  assert.ok(rules.some(({ selector }) => selector === '.glim-sel'));
  for (const { selector, body } of rules) {
    assert.doesNotMatch(body, /flex-wrap:\s*wrap/, selector);
    assert.doesNotMatch(body, /white-space:\s*normal/, selector);
  }
  const track = rules.find(({ selector }) => selector === '.glim-sel')!;
  const hidden = rules.find(({ selector }) => selector === '.glim-sel--listed > :not(.glim-sel-list)');
  assert.ok(hidden, 'the segments behind the dropdown');
  assert.match(hidden.body, /display:\s*none/);
  assert.match(track.body, /flex-wrap:\s*nowrap/);
  // Without it a grid or flex parent grows to hold the whole row, and the
  // strip never sees that it has run out of room.
  assert.match(track.body, /contain:\s*inline-size/);
});

test('a strip of words hides the glyph only where the segment has words to show', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(css, /\.glim-sel--words \.glim-sel-seg:has\(> \[data-sel-label\]\) > :not\(\[data-sel-label\]\) \{ display: none; \}/);
});

test('a vertical tile marked iconOnly shows its glyph alone and keeps its name in the bubble', () => {
  const tiles = strip({ orientation: 'vertical', mode: 'textGlyph' });
  const tile = (iconOnly: boolean) =>
    segmentView({ strip: tiles, orientation: 'vertical', size: 'md', variant: 'well', equalWidth: false, buttonHeight: false, hue: false, index: 0, label: 'Backups', hasGlyph: true, iconOnly, on: false, disabled: false, squeezed: false, cut: false });
  assert.match(tile(true).className, /glim-sel-tile--glyph/);
  assert.equal(tile(true).labelClass, 'glim-sr-only');
  assert.equal(tile(true).tip, 'Backups');
  assert.doesNotMatch(tile(false).className, /glim-sel-tile--glyph/);
  assert.equal(tile(false).labelClass, 'glim-sel-tile-label');
});

test('a tab panel comes in from the side of the tab it came from', () => {
  assert.equal(tabSlideDir(0, 2), 1);
  assert.equal(tabSlideDir(2, 1), -1);
  assert.equal(tabSlideDir(1, 1), null);
  assert.equal(tabSlideDir(-1, 1), null);
});

test('a strip that picks one value draws its choice on a thumb that glides', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /\.glim-sel-thumb \{[^}]*position: absolute;[^}]*background-color: var\(--accent\);/);
  assert.match(css, /\.glim-sel:has\(> \.glim-sel-seg\.glim-active:not\(:disabled\):hover\) > \.glim-sel-thumb \{ background-color: var\(--accent-hover\); \}/);
  assert.match(css, /\.glim-sel-thumb\[data-placed\] \{[^}]*transition: translate var\(--motion-page-dur\) var\(--motion-spring\)/);
  assert.match(css, /\.glim-sel:has\(> \.glim-sel-thumb\[data-placed\]\) \.glim-sel-seg\.glim-active \{[^}]*background-color: transparent;/);
  assert.match(css, /\.glim-sel--chip:has\(> \.glim-sel-thumb\) \{[^}]*background-color: var\(--stone-surface3\);/);
});

test('a hint draws an (i) after the label that opens a bubble of its own', () => {
  const view = segment({ hint: 'Only the last month' });
  assert.equal(view.hintClass, 'glim-info-icon');
  assert.equal(view.ownHint, true);
  assert.equal(view.tip, undefined);
});

test('the (i) of the chosen segment takes the ink of its fill', () => {
  assert.equal(segment({ hint: 'Only the last month', on: true }).hintClass, 'glim-info-icon glim-info-icon--on-accent');
});

test('a segment that already opens a bubble says its hint there', () => {
  const disabled = segment({ hint: 'Only the last month', title: 'Pick a folder first', disabled: true });
  assert.equal(disabled.tip, 'Pick a folder first: Only the last month');
  assert.equal(disabled.ownHint, false);
  assert.equal(segment({ hint: 'Only the last month', disabled: true }).tip, 'Only the last month');
  assert.equal(segment({ hint: 'Only the last month', cut: true }).ownHint, false);
});

test('a segment without visible words draws no (i) and says the hint in its bubble', () => {
  const glyph = segment({ strip: strip({ mode: 'glyph' }), hasGlyph: true, hint: 'Only the last month' });
  assert.equal(glyph.hintClass, null);
  assert.equal(glyph.tip, 'Closed in the last 30 days: Only the last month');
  const reactive = segment({ strip: strip({ mode: 'reactive' }), hasGlyph: true, hint: 'Only the last month' });
  assert.equal(reactive.hintClass, null);
  assert.equal(reactive.tip, 'Only the last month');
});

test('a squeezed strip hides the (i) with the label it follows', () => {
  assert.match(segment({ hint: 'Only the last month', squeezed: true }).hintClass!, /glim-sr-only/);
});
