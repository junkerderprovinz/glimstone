import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MARKS, TOAST_MARKS } from '../src/marks.ts';
import { placeMenu, tidyMenu, type MenuEntry } from '../src/menu.ts';
import { statusSummaryView, type StatusNeed } from '../src/statusSummary.ts';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector!.trim().replace(/\s+/g, ' '), body: body! }));

const view = { width: 1000, height: 800 };
const menu = { width: 256, height: 200 };

test('a menu opened with end lines its right edge up with the point', () => {
  assert.deepEqual(placeMenu(600, 100, menu, view, false, true), { left: 344, top: 100 });
});

test('under right to left a menu opened with end lines its left edge up with the point', () => {
  assert.deepEqual(placeMenu(600, 100, menu, view, false, true, true), { left: 600, top: 100 });
});

test('a menu opened with end near the start of the window stays inside it', () => {
  assert.equal(placeMenu(100, 100, menu, view, false, true).left, 8);
});

test('a menu opened without end keeps its start at the point', () => {
  assert.equal(placeMenu(600, 100, menu, view).left, 600);
});

test('a delete entry keeps no separator the menu did not ask for', () => {
  const entries: MenuEntry<string>[] = [{ label: 'Edit' }, { label: 'Delete' }];
  assert.deepEqual(tidyMenu(entries), entries);
});

// The owner's rule for every menu: what deletes looks like every other entry.
test('no menu row is painted in a state colour', () => {
  const painted = rules.filter(({ selector, body }) => /glim-menu(-item|-glyph|-label)|glim-select-item/.test(selector) && /(?<![\w-])color\s*:\s*var\(--status-/.test(body));
  assert.deepEqual(painted.map((r) => r.selector), []);
});

test('no stylesheet rule gives a menu row a danger or destructive variant', () => {
  assert.deepEqual(rules.map((r) => r.selector).filter((s) => /glim-menu[\w-]*--(danger|destructive)/.test(s)), []);
});

test("a row's action and its More button stay in view at rest", () => {
  const hidden = rules.filter(({ selector, body }) => /glim-list-row-(end|actions|more)/.test(selector) && /(?<![\w-])(opacity\s*:\s*0\s*;|visibility\s*:\s*hidden|display\s*:\s*none)/.test(body));
  assert.deepEqual(hidden.map((r) => r.selector), []);
});

test('the More mark is the assortment\'s IconMore', () => {
  const glyphs: { name: string; viewBox: string }[] = JSON.parse(readFileSync(new URL('../glyphs.json', import.meta.url), 'utf8'));
  assert.equal(MARKS.more.viewBox, glyphs.find((g) => g.name === 'IconMore')!.viewBox);
});

const need = (count: number, tone?: 'warn' | 'fail'): StatusNeed<string> => ({ count, tone, label: `${count} things`, action: { label: 'Look', labelKey: null, onClick: () => {} } });

test('a status summary leaves out every need that counts zero', () => {
  assert.deepEqual(statusSummaryView('warn', [need(2), need(0), need(1, 'fail')]).needs.map((n) => [n.count, n.tone]), [
    [2, 'warn'],
    [1, 'fail'],
  ]);
});

test('a status summary with nothing waiting is the one calm line', () => {
  const calm = statusSummaryView('ok', [need(0)]);
  assert.deepEqual([calm.tone, calm.mark, calm.needs], ['ok', MARKS.check, []]);
});

test('a status summary never says all is well while something waits', () => {
  const said = statusSummaryView('ok', [need(1)]);
  assert.deepEqual([said.tone, said.mark], ['warn', TOAST_MARKS.warn]);
});

test('a failing status summary keeps the failure mark', () => {
  assert.equal(statusSummaryView('fail', [need(1)]).mark, TOAST_MARKS.fail);
});
