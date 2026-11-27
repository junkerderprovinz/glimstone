import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clockColumn, clockColumnKey, clockIndex, formatTime, parseTime, segmentText, showChosen, stepSegment, timeKey, timeRangeValue, timeWheel, typeDigit, wheelSegments } from '../src/timePicker.ts';
import { componentText } from '../src/componentTexts.ts';

test('a time travels as two-digit hours and minutes', () => {
  assert.deepEqual(parseTime('08:30'), [8, 30]);
  assert.deepEqual(parseTime('8:05'), [8, 5]);
  assert.equal(formatTime([8, 30]), '08:30');
  assert.equal(formatTime([0, 0]), '00:00');
});

test('anything that is no time leaves both segments empty', () => {
  for (const wrong of ['24:00', '12:60', '1230', '', null, undefined, 'noon']) assert.deepEqual(parseTime(wrong), [null, null], String(wrong));
});

test('a field with an empty segment holds no time', () => {
  assert.equal(formatTime([8, null]), null);
  assert.equal(formatTime([null, 30]), null);
});

test('an empty segment shows its mark, a full one two digits', () => {
  assert.equal(segmentText(null), '--');
  assert.equal(segmentText(7), '07');
});

test('the arrows count a segment round the clock', () => {
  assert.equal(stepSegment(59, 1, 1), 0);
  assert.equal(stepSegment(0, 1, -1), 59);
  assert.equal(stepSegment(23, 0, 1), 0);
  assert.equal(stepSegment(0, 0, -1), 23);
});

test('an empty segment starts at the bottom going up and at the top going down', () => {
  assert.equal(stepSegment(null, 0, 1), 0);
  assert.equal(stepSegment(null, 0, -1), 23);
  assert.equal(stepSegment(null, 1, -1, 15), 45);
});

test('minutes counted in steps land on the step grid', () => {
  assert.equal(stepSegment(7, 1, 1, 15), 15);
  assert.equal(stepSegment(7, 1, -1, 15), 0);
  assert.equal(stepSegment(45, 1, 1, 15), 0);
});

test('a first digit waits for a second unless none could follow', () => {
  assert.deepEqual(typeDigit(0, '', 1), { value: 1, buffer: '1', done: false });
  assert.deepEqual(typeDigit(0, '1', 7), { value: 17, buffer: '', done: true });
  assert.deepEqual(typeDigit(0, '', 3), { value: 3, buffer: '', done: true });
  assert.deepEqual(typeDigit(1, '', 6), { value: 6, buffer: '', done: true });
  assert.deepEqual(typeDigit(1, '', 5), { value: 5, buffer: '5', done: false });
});

test('a second digit that runs past the clock starts the segment over', () => {
  assert.deepEqual(typeDigit(0, '2', 7), { value: 7, buffer: '', done: true });
});

test('digits fill the hours, then the focus moves on to the minutes', () => {
  const first = timeKey([null, null], 0, '0', '');
  assert.deepEqual(first, { values: [0, null], buffer: '0', focus: 0 });
  assert.deepEqual(timeKey(first!.values, 0, '8', first!.buffer), { values: [8, null], buffer: '', focus: 1 });
});

test('in a range the last minute of the start moves on to the end', () => {
  assert.equal(timeKey([8, null, null, null], 1, '7', '')!.focus, 2);
  assert.equal(timeKey([8, 0, 17, null], 3, '7', '')!.focus, 3);
});

test('the arrows up and down count, sideways they move between the segments', () => {
  assert.deepEqual(timeKey([8, 0], 1, 'ArrowUp', '', 15), { values: [8, 15], buffer: '', focus: 1 });
  assert.deepEqual(timeKey([8, 0], 0, 'ArrowDown', ''), { values: [7, 0], buffer: '', focus: 0 });
  assert.equal(timeKey([8, 0], 0, 'ArrowRight', '')!.focus, 1);
  assert.equal(timeKey([8, 0], 1, 'ArrowLeft', '')!.focus, 0);
  assert.equal(timeKey([8, 0], 1, 'ArrowRight', '')!.focus, 1);
  assert.equal(timeKey([8, 0, 17, 0], 1, 'ArrowRight', '')!.focus, 2);
});

test('Home and End go to the ends of the segment', () => {
  assert.deepEqual(timeKey([8, 20], 0, 'End', '')!.values, [23, 20]);
  assert.deepEqual(timeKey([8, 20], 1, 'End', '', 15)!.values, [8, 45]);
  assert.deepEqual(timeKey([8, 20], 1, 'Home', '')!.values, [8, 0]);
});

test('a colon after the hours moves on to the minutes', () => {
  assert.equal(timeKey([8, null], 0, ':', '')!.focus, 1);
});

test('Backspace empties a segment, and in an empty one steps back', () => {
  assert.deepEqual(timeKey([8, 30], 1, 'Backspace', ''), { values: [8, null], buffer: '', focus: 1 });
  assert.deepEqual(timeKey([8, null], 1, 'Backspace', ''), { values: [8, null], buffer: '', focus: 0 });
});

test('a key a segment does not take is left to the page', () => {
  assert.equal(timeKey([8, 30], 0, 'Tab', ''), null);
  assert.equal(timeKey([8, 30], 0, 'a', ''), null);
});

test('a range travels as its start and its end, each null while a segment is empty', () => {
  assert.deepEqual(timeRangeValue([8, 0, 17, 0]), ['08:00', '17:00']);
  assert.deepEqual(timeRangeValue([8, 0, null, 0]), ['08:00', null]);
});

test('the wheel counts a segment, up later and down earlier', () => {
  assert.deepEqual(timeWheel([8, 30], 0, -100), [9, 30]);
  assert.deepEqual(timeWheel([8, 30], 0, 100), [7, 30]);
  assert.deepEqual(timeWheel([23, 30], 0, -3), [0, 30]);
});

test('the wheel counts the minutes by their step, round the clock', () => {
  assert.deepEqual(timeWheel([8, 45], 1, -1.5, 15), [8, 0]);
  assert.deepEqual(timeWheel([8, 7], 1, 40, 15), [8, 0]);
  assert.deepEqual(timeWheel([8, 0, 17, 0], 3, 100, 15), [8, 0, 17, 45]);
});

test('a wheel that only moves sideways leaves the segments to the page', () => {
  assert.equal(timeWheel([8, 30], 0, 0), null);
});

// A field of two segments, the second one focused, and a wheel turned over one of them.
function wheelField(focused: number) {
  const doc: { activeElement: unknown } = { activeElement: null };
  const segments = [0, 1].map(() => ({ closest: (q: string) => (q === '.glim-time-seg' ? segment : null) }) as { closest: (q: string) => unknown });
  let segment: unknown;
  let listener: ((e: unknown) => void) | undefined;
  const root = {
    ownerDocument: doc,
    querySelectorAll: () => segments,
    addEventListener: (_: string, fn: (e: unknown) => void) => (listener = fn),
    removeEventListener: () => (listener = undefined),
  };
  doc.activeElement = segments[focused];
  const turn = (over: number, deltaY: number) => {
    segment = segments[over];
    const e = { target: segments[over], deltaY, prevented: false, preventDefault: () => (e.prevented = true) };
    listener?.(e);
    return e.prevented;
  };
  return { root: root as unknown as HTMLElement, turn, attached: () => listener !== undefined };
}

test('the wheel counts the segment that has the focus and keeps the page still', () => {
  const field = wheelField(1);
  const counted: [number, number][] = [];
  wheelSegments(field.root, (at, deltaY) => (counted.push([at, deltaY]), true));
  assert.equal(field.turn(1, -100), true);
  assert.deepEqual(counted, [[1, -100]]);
});

test('a wheel over a segment without the focus scrolls the page', () => {
  const field = wheelField(1);
  let counted = false;
  wheelSegments(field.root, () => (counted = true));
  assert.equal(field.turn(0, -100), false);
  assert.equal(counted, false);
});

test('a wheel the field does not count scrolls the page', () => {
  const field = wheelField(0);
  wheelSegments(field.root, () => false);
  assert.equal(field.turn(0, 100), false);
});

test('the wheel lets go of the field when it is detached', () => {
  const field = wheelField(0);
  wheelSegments(field.root, () => true)();
  assert.equal(field.attached(), false);
});

test('the clock offers every hour, and the minutes on the step grid', () => {
  assert.deepEqual(clockColumn(0), Array.from({ length: 24 }, (_, i) => i));
  assert.equal(clockColumn(1).length, 60);
  assert.deepEqual(clockColumn(1, 15), [0, 15, 30, 45]);
  assert.deepEqual(clockColumn(3, 10), [0, 10, 20, 30, 40, 50]);
  assert.deepEqual(clockColumn(2, 15).length, 24);
});

test('a column opens at its value, the step below one off the grid, the top for an empty segment', () => {
  assert.equal(clockIndex([0, 15, 30, 45], 30), 2);
  assert.equal(clockIndex([0, 15, 30, 45], 40), 2);
  assert.equal(clockIndex([0, 15, 30, 45], null), 0);
});

test('the arrows walk a column and stop at its ends, Home and End go to them', () => {
  assert.equal(clockColumnKey(24, 3, 'ArrowDown'), 4);
  assert.equal(clockColumnKey(24, 3, 'ArrowUp'), 2);
  assert.equal(clockColumnKey(24, 23, 'ArrowDown'), 23);
  assert.equal(clockColumnKey(24, 0, 'ArrowUp'), 0);
  assert.equal(clockColumnKey(24, 9, 'Home'), 0);
  assert.equal(clockColumnKey(4, 1, 'End'), 3);
  assert.equal(clockColumnKey(24, 9, 'a'), null);
});

test('a column scrolls its chosen option into the middle', () => {
  const chosen = { offsetTop: 300, offsetHeight: 36 };
  const column = { clientHeight: 216, scrollTop: 0, querySelector: (q: string) => (q === '[aria-selected="true"]' ? chosen : null) };
  showChosen(column as unknown as HTMLElement);
  assert.equal(column.scrollTop, 300 - (216 - 36) / 2);
});

test('a column without a chosen option scrolls to the one the focus would take', () => {
  const stop = { offsetTop: 100, offsetHeight: 36 };
  const column = { clientHeight: 216, scrollTop: 50, querySelector: (q: string) => (q === '[tabindex="0"]' ? stop : null) };
  showChosen(column as unknown as HTMLElement);
  assert.equal(column.scrollTop, 100 - (216 - 36) / 2);
});

test('the time picker speaks every language the components do', () => {
  assert.equal(componentText('de').timePicker.hour, 'Stunden');
  assert.equal(componentText('de').timePicker.pick, 'Uhrzeit wählen');
  assert.equal(componentText('en').timePicker.to, 'to');
});
