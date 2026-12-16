import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INSTANCE_KINDS, KIND_GLYPHS, instanceKindOf, kindGlyphSvg } from '../src/kindGlyph.ts';

test('the kinds are the five places an instance runs', () => {
  assert.deepEqual([...INSTANCE_KINDS], ['container', 'server', 'desktop', 'phone', 'extension']);
});

test('every kind has a filled drawing of its own', () => {
  assert.deepEqual(Object.keys(KIND_GLYPHS).sort(), [...INSTANCE_KINDS].sort());
  const drawings = INSTANCE_KINDS.map((k) => KIND_GLYPHS[k].svg);
  assert.equal(new Set(drawings).size, drawings.length);
  for (const svg of drawings) {
    assert.match(svg, /^<path [^>]*d="[^"]+"[^>]*\/>$/);
    assert.doesNotMatch(svg, /stroke|fill="/);
  }
});

test('each drawing stands in a square box with the same air round its ink', () => {
  for (const kind of INSTANCE_KINDS) {
    const [, , w, h] = KIND_GLYPHS[kind].viewBox.split(' ').map(Number);
    assert.equal(w, h, kind);
  }
  assert.equal(KIND_GLYPHS.server.viewBox, '-1 -1 16 16');
  assert.equal(KIND_GLYPHS.phone.viewBox, '-2.333 -2.333 18.667 18.667');
});

test('the drawing comes as an svg in the current colour, hidden from a screen reader', () => {
  assert.equal(
    kindGlyphSvg('server'),
    `<svg viewBox="-1 -1 16 16" width="22" height="22" fill="currentColor" aria-hidden="true">${KIND_GLYPHS.server.svg}</svg>`,
  );
  assert.match(kindGlyphSvg('phone', 40), /width="40" height="40"/);
});

test('the words apps report map onto a kind', () => {
  const cases: [string, string][] = [
    ['container', 'container'],
    ['server', 'server'],
    ['desktop', 'desktop'],
    ['phone', 'phone'],
    ['android', 'phone'],
    ['mobile', 'phone'],
    ['extension', 'extension'],
    [' Android ', 'phone'],
    ['DESKTOP', 'desktop'],
  ];
  for (const [word, kind] of cases) assert.equal(instanceKindOf(word), kind, word);
});

test('a word no app reports, or none at all, is no kind', () => {
  assert.equal(instanceKindOf('toaster'), undefined);
  assert.equal(instanceKindOf(''), undefined);
  assert.equal(instanceKindOf(undefined), undefined);
  assert.equal(instanceKindOf('constructor'), undefined);
});
