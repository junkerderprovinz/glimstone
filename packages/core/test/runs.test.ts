import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RUNS_TEXT, runDayGroups, runLegendMarks, runQuiet, runStripMarks, runsBandView, type RunEntry } from '../src/runs.ts';
import { componentText } from '../src/componentTexts.ts';

const at = (day: string, time = '12:00') => new Date(`${day}T${time}:00`);

test('a strip holds the last ten runs, oldest first, and fills the rest from the left with empty pills', () => {
  assert.deepEqual(runStripMarks(['fail', 'ok', 'warn']), ['none', 'none', 'none', 'none', 'none', 'none', 'none', 'warn', 'ok', 'fail']);
  const many = Array.from({ length: 14 }, (_, i) => (i === 0 ? 'stopped' : 'ok') as const);
  const strip = runStripMarks(many);
  assert.equal(strip.length, 10);
  assert.equal(strip[9], 'stopped');
  assert.ok(!strip.includes('none'));
});

test('a strip says what it shows and counts each kind of run in its name', () => {
  assert.equal(RUNS_TEXT.strip(runStripMarks(['ok', 'fail', 'ok'])), 'the last ten runs, newest on the right: 2 worked, 1 failed');
  assert.equal(RUNS_TEXT.strip(runStripMarks([])), 'the last ten runs, newest on the right: no runs yet');
});

test('the legend names stopped runs only where one of them shows', () => {
  assert.deepEqual(runLegendMarks(false), ['ok', 'fail', 'warn']);
  assert.deepEqual(runLegendMarks(true), ['ok', 'fail', 'warn', 'stopped']);
});

test('the band counts the window, scales against its busiest day and frames today', () => {
  const days = [
    { day: '2026-12-15', runs: 4, failed: 1 },
    { day: '2026-12-16', runs: 0, failed: 0 },
    { day: '2026-12-17', runs: 8, failed: 0 },
    { day: '2026-12-18', runs: 2, failed: 2 },
  ];
  const view = runsBandView(days, at('2026-12-18'));
  assert.deepEqual([view.runs, view.failed], [14, 3]);
  assert.deepEqual(
    view.columns.map((c) => [c.fine, c.failed, c.today]),
    [
      [33, 11, false],
      [0, 0, false],
      [88, 0, false],
      [0, 22, true],
    ],
  );
});

test('a quiet day keeps a sliver of a bar, so a column with one run still shows', () => {
  const view = runsBandView([{ day: '2026-12-17', runs: 1, failed: 1 }, { day: '2026-12-18', runs: 90, failed: 0 }], at('2026-12-18'));
  assert.equal(view.columns[0].failed, 4);
  assert.equal(runsBandView([{ day: '2026-12-17', runs: 1, failed: 0 }, { day: '2026-12-18', runs: 90, failed: 0 }], at('2026-12-18')).columns[0].fine, 3);
});

test('the band names a date every seven days and today at the end', () => {
  const days = Array.from({ length: 30 }, (_, i) => ({ day: `2026-11-${String(i + 1).padStart(2, '0')}`, runs: 1, failed: 0 }));
  const view = runsBandView(days, at('2026-11-30'));
  const named = view.columns.map((c, i) => [i, c.label, c.align]).filter(([, label]) => label);
  assert.deepEqual(named, [
    [0, 'Nov 1', 'start'],
    [7, 'Nov 8', 'middle'],
    [14, 'Nov 15', 'middle'],
    [21, 'Nov 22', 'middle'],
    [29, 'Today', 'end'],
  ]);
  assert.equal(view.columns[29].tip, 'Today, 1 run');
  assert.equal(view.columns[3].tip, 'Nov 4, 1 run');
});

test('the band words the window and the last run in the language it is given', () => {
  const now = at('2026-12-18', '09:00');
  assert.equal(RUNS_TEXT.window(42, 30), '42 runs in the last 30 days');
  assert.equal(RUNS_TEXT.failedOf(1), '1 of them failed');
  assert.equal(RUNS_TEXT.last(at('2026-12-17', '22:02'), now), 'last run yesterday at 10:02 PM');
  assert.equal(RUNS_TEXT.last(at('2026-12-15', '04:01'), now), 'last run Tuesday at 04:01 AM');
  assert.equal(componentText('de').runs.window(42, 30), '42 Läufe in den letzten 30 Tagen');
  assert.equal(componentText('de').runs.last(at('2026-12-17', '22:02'), now), 'zuletzt gestern um 22:02 Uhr');
  assert.equal(componentText('ru').runs.window(21, 30), '21 запуск за последние 30 дней');
});

const run = (id: string, started: string, extra: Partial<RunEntry> = {}): RunEntry => ({ id, name: 'Documents', started, state: 'ok', ...extra });

test('a run that went fine and changed nothing is quiet', () => {
  assert.equal(runQuiet(run('a', '2026-12-18T10:00:00')), true);
  assert.equal(runQuiet(run('a', '2026-12-18T10:00:00', { parts: [{ text: '3 copied' }] })), false);
  assert.equal(runQuiet(run('a', '2026-12-18T10:00:00', { state: 'fail', failure: 'Disk full' })), false);
  assert.equal(runQuiet(run('a', '2026-12-18T10:00:00', { state: 'running' })), false);
});

test('runs fall into one group a day, newest first, and a busy day folds its quiet runs', () => {
  const now = at('2026-12-18', '20:00');
  const runs = [
    run('a', '2026-12-18T10:00:00', { parts: [{ text: '3 copied' }] }),
    ...['09', '08', '07', '06', '05', '04'].map((h) => run(`q${h}`, `2026-12-18T${h}:00:00`)),
    run('b', '2026-12-17T22:00:00'),
  ];
  const days = runDayGroups(runs, now, { withToday: true });
  assert.deepEqual(
    days.map((d) => [d.key, d.shown.map((r) => r.id), d.quiet.length, d.folds]),
    [
      ['2026-12-18', ['a'], 6, true],
      ['2026-12-17', ['b'], 1, false],
    ],
  );
});

test('a day with five quiet runs keeps them all in view', () => {
  const runs = ['09', '08', '07', '06', '05'].map((h) => run(h, `2026-12-18T${h}:00:00`));
  const [day] = runDayGroups(runs, at('2026-12-18', '20:00'), { withToday: true });
  assert.equal(day.folds, false);
  assert.equal(day.shown.length, 5);
});

test('today stands first, empty, while nothing has run yet', () => {
  const days = runDayGroups([run('b', '2026-12-17T22:00:00')], at('2026-12-18', '20:00'), { withToday: true });
  assert.deepEqual(days.map((d) => [d.key, d.runs.length]), [['2026-12-18', 0], ['2026-12-17', 1]]);
  assert.equal(runDayGroups([run('b', '2026-12-17T22:00:00')], at('2026-12-18', '20:00'), { withToday: false }).length, 1);
});

test('a day head says today, yesterday or the weekday, then the date', () => {
  const now = at('2026-12-18', '20:00');
  assert.deepEqual(RUNS_TEXT.day(at('2026-12-18'), now), { name: 'Today', date: 'Friday, December 18' });
  assert.deepEqual(RUNS_TEXT.day(at('2026-12-17'), now), { name: 'Yesterday', date: 'Thursday, December 17' });
  assert.deepEqual(RUNS_TEXT.day(at('2026-12-14'), now), { name: 'Monday', date: 'December 14' });
  assert.deepEqual(RUNS_TEXT.day(at('2025-12-14'), now), { name: 'Sunday', date: 'December 14, 2025' });
  assert.equal(componentText('fr').runs.day(at('2026-12-14'), now).name, 'Lundi');
});

test('the folded row counts the quiet runs it holds', () => {
  assert.equal(RUNS_TEXT.moreQuiet(6), '6 more runs without changes');
  assert.equal(RUNS_TEXT.allQuiet(6), '6 runs, none with changes');
  assert.equal(componentText('de').runs.moreQuiet(6), '6 weitere Läufe ohne Änderung');
});
