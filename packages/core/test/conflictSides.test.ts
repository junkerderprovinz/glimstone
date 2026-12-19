import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFLICT_SIDES_KEYS, CONFLICT_SIDES_TEXT, conflictSize, conflictView } from '../src/conflictSides.ts';
import { componentText } from '../src/componentTexts.ts';

const version = (size: number, modified: string, name = 'report.odt') => ({ size, modified: new Date(modified), name });

test('the side changed last is the newer one', () => {
  assert.equal(conflictView(version(10, '2026-12-08T09:00:00Z'), version(10, '2026-12-08T10:00:00Z')).newer, 'right');
  assert.equal(conflictView(version(10, '2026-12-08T11:00:00Z'), version(10, '2026-12-08T10:00:00Z')).newer, 'left');
});

test('two sides changed at the same moment have no newer one', () => {
  assert.equal(conflictView(version(10, '2026-12-08T09:00:00Z'), version(12, '2026-12-08T09:00:00Z')).newer, null);
});

test('only the values that differ between the sides are marked', () => {
  assert.deepEqual(conflictView(version(10, '2026-12-08T09:00:00Z'), version(12, '2026-12-08T09:00:00Z')).differs, { size: true, changed: false });
  assert.deepEqual(conflictView(version(10, '2026-12-08T09:00:00Z'), version(10, '2026-12-08T09:30:00Z')).differs, { size: false, changed: true });
});

test('a size not known yet is not marked as differing', () => {
  const unknown = { modified: new Date('2026-12-08T09:00:00Z'), name: 'report.odt' };
  assert.equal(conflictView(unknown, version(12, '2026-12-08T09:00:00Z')).differs.size, false);
  assert.equal(conflictView(version(12, '2026-12-08T09:00:00Z'), unknown).differs.size, false);
});

test('a size not known yet says so, and a known one is written in the language given', () => {
  assert.deepEqual(conflictSize({ modified: new Date(), name: 'a' }, CONFLICT_SIDES_TEXT, 'en'), { text: 'Not known yet', known: false });
  assert.deepEqual(conflictSize(version(2_458, '2026-12-08T09:00:00Z'), CONFLICT_SIDES_TEXT, 'de'), { text: '2,4 kB', known: true });
});

test('the buttons carry the keys an app resolves its glyphs by', () => {
  assert.deepEqual(CONFLICT_SIDES_KEYS, { left: 'keepLeft', right: 'keepRight', both: 'keepBoth' });
});

test('the sides speak the language they are given', () => {
  assert.equal(CONFLICT_SIDES_TEXT.keepBoth, 'Keep both files');
  assert.equal(componentText('de').conflictSides.keepBoth, 'Beide Dateien behalten');
  assert.equal(componentText('de').conflictSides.keep, 'Diese behalten');
  for (const lang of ['ja', 'ar', 'fi', 'ru']) {
    assert.ok(componentText(lang).conflictSides.otherToTrash, lang);
    assert.match(componentText(lang).conflictSides.keepSide, /\{side\}/, lang);
  }
});
