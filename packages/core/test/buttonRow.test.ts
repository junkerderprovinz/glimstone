import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchButtonRowAsk, watchButtonRowFit } from '../src/buttonRow.ts';

const LINE = 32;
const GAP = 12;

/**
 * A row of buttons at the end of a box with `room` inside its 20px padding.
 * "glyphs" takes 4 off each button, "tight" 10 and "words" 30, and the last
 * button is a ConfirmButton whose question is `question` wide. `foot` makes it
 * a window's foot.
 */
function fakeRow(widths: number[], room: number, question = 0, foot = true) {
  const live = new Set<() => void>();
  class Observer {
    fn: () => void;
    constructor(fn: () => void) { live.add((this.fn = fn)); }
    observe() {}
    disconnect() { live.delete(this.fn); }
  }
  const last = widths.length - 1;
  let asking = false;
  const dataset: Record<string, string | undefined> = {};
  const place = new Map<string, string>();
  const covered = () => dataset.rowAsks !== undefined;
  const less = () => ({ glyphs: 4, tight: 10, words: 30 })[dataset.rowFit!] ?? 0;
  const width = (i: number) => (asking && !covered() && i === last ? question : widths[i]! - less());
  // Each button's line and where it starts on it, filled from the start of the row.
  const laid = () => {
    let line = 0;
    let end = -GAP;
    return widths.map((_, i) => {
      if (end + GAP + width(i) > room) [line, end] = [line + 1, -GAP];
      const left = 20 + end + GAP;
      end += GAP + width(i);
      return { top: line * LINE, bottom: (line + 1) * LINE, height: LINE, left, right: left + width(i) };
    });
  };
  const lines = () => laid()[last]!.top / LINE + 1;
  const own = () => ({ top: 0, bottom: lines() * LINE, left: 20, right: 20 + room });
  const buttons = widths.map((_, i) => ({ i, dataset: {} as Record<string, string>, getBoundingClientRect: () => laid()[i]! }));
  const wrap = {
    style: { setProperty: (name: string, value: string) => void place.set(name, value), set width(v: string) { place.set('width', v); }, set height(v: string) { place.set('height', v); } },
    querySelector: () => buttons[last],
    getBoundingClientRect: () => laid()[last]!,
    removeAttribute: () => place.clear(),
  };
  const row = {
    dataset,
    ownerDocument: {},
    matches: () => foot,
    parentElement: { padded: true, get offsetHeight() { return lines() * LINE; }, getBoundingClientRect: () => ({ left: 0, right: room + 40 }) },
    getClientRects: () => [1],
    getBoundingClientRect: own,
    querySelector: () => (asking ? { closest: () => wrap } : null),
    querySelectorAll: (s: string) => (s === '.glim-btn' ? buttons : s.startsWith('.glim-btn:not') ? buttons.slice(0, last) : s === '.glim-confirm-button-wrap' ? [wrap] : []),
  };
  Object.assign(globalThis, {
    ResizeObserver: Observer,
    MutationObserver: Observer,
    getComputedStyle: (el: { i?: number; padded?: boolean }) =>
      el.i === undefined ? { direction: 'ltr', paddingInlineStart: el.padded ? '20px' : '0px' } : { width: `${width(el.i)}px`, height: `${LINE}px` },
  });
  const changed = () => [...live].forEach((fn) => fn());
  return {
    row: row as unknown as HTMLElement,
    fit: () => dataset.rowFit,
    asks: covered,
    lines,
    under: () => buttons.filter((b) => b.dataset.rowUnder !== undefined).map((b) => b.i),
    place,
    resize(to: number) { room = to; changed(); },
    ask(on: boolean) { asking = on; changed(); },
    watched: () => live.size,
  };
}

test('buttons that fit keep their normal size', () => {
  const r = fakeRow([90, 90, 90], 318);
  watchButtonRowFit(r.row);
  assert.equal(r.fit(), undefined);
});

test('buttons a hair too wide only take smaller glyphs', () => {
  const r = fakeRow([100, 100, 100], 315);
  watchButtonRowFit(r.row);
  assert.deepEqual([r.fit(), r.lines()], ['glyphs', 1]);
});

test('buttons a little too wide move closer together, and wider ones drop their glyphs', () => {
  const r = fakeRow([100, 100, 100], 300);
  watchButtonRowFit(r.row);
  assert.deepEqual([r.fit(), r.lines()], ['tight', 1]);
  r.resize(250);
  assert.deepEqual([r.fit(), r.lines()], ['words', 1]);
});

test('a row outside a window\'s foot keeps its glyphs and wraps', () => {
  const r = fakeRow([100, 100, 100], 300, 0, false);
  watchButtonRowFit(r.row);
  assert.deepEqual([r.fit(), r.lines()], ['tight', 1]);
  r.resize(250);
  assert.deepEqual([r.fit(), r.lines()], [undefined, 2]);
});

test('a row that nothing helps wraps at its normal size', () => {
  const r = fakeRow([100, 100, 100], 220);
  watchButtonRowFit(r.row);
  assert.deepEqual([r.fit(), r.lines()], [undefined, 2]);
});

test('a row gets its normal size back once the box has room again', () => {
  const r = fakeRow([100, 100, 100], 250);
  watchButtonRowFit(r.row);
  r.resize(400);
  assert.equal(r.fit(), undefined);
});

test('a question with room beside the others grows in the row', () => {
  const r = fakeRow([90, 90, 90], 500, 220);
  watchButtonRowFit(r.row);
  r.ask(true);
  assert.equal(r.asks(), false);
});

test('a question without room lies over the row, and its button keeps its place', () => {
  const r = fakeRow([90, 90, 90], 318, 220);
  watchButtonRowFit(r.row);
  r.ask(true);
  assert.equal(r.asks(), true);
  assert.deepEqual([r.place.get('width'), r.place.get('height')], ['90px', '32px']);
  assert.deepEqual(['top', 'bottom', 'end', 'width', 'height', 'room'].map((name) => r.place.get(`--ask-${name}`)), ['0px', '0px', '24px', '294px', '32px', '294px']);
  r.ask(false);
  assert.equal(r.asks(), false);
  assert.equal(r.place.size, 0);
});

test('in a row that wraps the question lies over its own line alone', () => {
  const r = fakeRow([200, 90, 90], 220, 210);
  watchButtonRowFit(r.row);
  r.ask(true);
  assert.deepEqual(r.under(), [1]);
  assert.equal(r.place.get('--ask-top'), '32px');
});

test('a row watched for its question alone wraps at its normal size and still lays the question over its line', () => {
  const r = fakeRow([90, 90, 90], 250, 220);
  watchButtonRowAsk(r.row);
  assert.equal(r.fit(), undefined);
  assert.equal(r.lines(), 2);
  r.ask(true);
  assert.equal(r.asks(), true);
});

test('the teardown stops the watching', () => {
  const r = fakeRow([90, 90], 318);
  watchButtonRowFit(r.row)();
  assert.equal(r.watched(), 0);
});
