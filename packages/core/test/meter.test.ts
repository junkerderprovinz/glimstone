import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { meterView, SPACE_METER_TEXT, SPACE_WARN_AT, spaceMeterBar, spaceMeterView } from '../src/meter.ts';
import { componentText } from '../src/componentTexts.ts';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function rule(selector: string): string {
  const at = CSS.indexOf(`${selector} {`);
  assert.ok(at >= 0, `no rule ${selector}`);
  return CSS.slice(at + selector.length + 2, CSS.indexOf('}', at));
}

test('a meter with a warning level takes the warning colour from there and the fault colour past its threshold', () => {
  assert.doesNotMatch(meterView(0.7, { warnAt: 0.75 }).className, /--warn|--full/);
  assert.match(meterView(0.75, { warnAt: 0.75 }).className, /glim-meter-track--warn/);
  const full = meterView(0.92, { warnAt: 0.75 }).className;
  assert.match(full, /glim-meter-track--full/);
  assert.doesNotMatch(full, /--warn/);
  assert.doesNotMatch(meterView(0.8).className, /--warn/);
});

test('a space meter says what is in use on one side and what is free of the whole on the other', () => {
  const view = spaceMeterView({ used: 63 * 1024 ** 2, total: 100 * 1024 ** 2 }, SPACE_METER_TEXT, 'en')!;
  assert.equal(view.value, 0.63);
  assert.equal(view.used, '63 MB in use');
  assert.equal(view.free, '37 MB of 100 MB free');
});

test('a space meter writes its figures the way the page language does', () => {
  const view = spaceMeterView({ used: 1024 ** 4, total: 1.8 * 1024 ** 4 }, componentText('de').spaceMeter, 'de')!;
  // ICU keeps some units to their figure with a no-break space and others not.
  const plain = (s: string) => s.replace(/\s/g, ' ');
  assert.equal(plain(view.used), '1 TB belegt');
  assert.equal(plain(view.free), '819 GB von 1,8 TB frei');
});

test('a space meter works out what is in use from what is free', () => {
  const view = spaceMeterView({ free: 25 * 1024 ** 3, total: 100 * 1024 ** 3 }, SPACE_METER_TEXT, 'en')!;
  assert.equal(view.value, 0.75);
  assert.equal(view.used, '75 GB in use');
});

test('a space meter with nothing to measure has no level', () => {
  assert.equal(spaceMeterView({ total: 0 }, SPACE_METER_TEXT, 'en'), null);
});

test('a space meter warns at three quarters and is full at nine tenths', () => {
  assert.doesNotMatch(meterView(0.74, { warnAt: SPACE_WARN_AT }).className, /--warn/);
  assert.match(meterView(0.75, { warnAt: SPACE_WARN_AT }).className, /--warn/);
  assert.match(meterView(0.9, { warnAt: SPACE_WARN_AT }).className, /--full/);
  assert.match(rule('.glim-meter-track--warn .glim-meter-fill'), /background-color: var\(--status-warn-solid\);/);
});

test('a space meter is an 8px bar with its two lines under it', () => {
  assert.match(rule('.glim-meter-track--space'), /height: 0\.5rem;/);
  const legend = rule('.glim-meter-space-legend');
  assert.match(legend, /justify-content: space-between;/);
  assert.match(legend, /font-size: var\(--text-meta\);/);
});

test('on a narrow row each line wraps in its own half, so the free line stays at the end', () => {
  assert.doesNotMatch(rule('.glim-meter-space-legend'), /flex-wrap: wrap;/);
  assert.match(rule('.glim-meter-space-legend > :last-child'), /text-align: end;/);
});

test('a space bar warns from three quarters by default and keeps a sliver in sight on a nearly empty storage', () => {
  const bar = spaceMeterBar(0.8);
  assert.match(bar.className, /glim-meter-track--space/);
  assert.match(bar.className, /glim-meter-track--warn/);
  assert.equal(bar.width, '80%');
  assert.equal(spaceMeterBar(0.001).width, '2%');
  assert.doesNotMatch(spaceMeterBar(0.8, { warnAt: 0.85 }).className, /--warn/);
  assert.match(spaceMeterBar(0.95).className, /--full/);
});
