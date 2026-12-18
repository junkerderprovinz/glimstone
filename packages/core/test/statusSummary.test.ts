import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statusSummaryView, type StatusNeed, type StatusTile } from '../src/statusSummary.ts';

const act = { label: 'Show', labelKey: null, onClick: () => {} };
const needs: StatusNeed<string>[] = [
  { count: 1, tone: 'fail', label: 'Failed', action: act },
  { count: 0, label: 'Conflicts', action: act },
  { count: 2, tone: 'info', label: 'Anomalies', action: act },
];
const calm: StatusTile<string>[] = [
  { figure: 9, tone: 'ok', label: 'Jobs in order', action: act },
  { figure: '22:02', label: 'Last run', note: 'yesterday, no errors' },
];

test('a tile stands for each need that counts something, in the colour of its state', () => {
  const view = statusSummaryView('fail', needs, calm);
  assert.deepEqual(
    view.tiles.map((t) => [t.figure, t.label, t.tone]),
    [
      [1, 'Failed', 'fail'],
      [2, 'Anomalies', 'info'],
    ],
  );
});

test('with nothing waiting the tiles say what is in order, and a tile without a tone stays neutral', () => {
  const view = statusSummaryView('ok', needs.map((n) => ({ ...n, count: 0 })), calm);
  assert.equal(view.tone, 'ok');
  assert.deepEqual(
    view.tiles.map((t) => [t.figure, t.tone, t.note]),
    [
      [9, 'ok', undefined],
      ['22:02', 'neutral', 'yesterday, no errors'],
    ],
  );
});

test('an anomaly waiting keeps an all-is-well summary from saying so', () => {
  assert.equal(statusSummaryView('ok', [needs[2]]).tone, 'warn');
});
