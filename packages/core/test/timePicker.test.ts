import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DIAL,
  attachDial,
  dialAngle,
  dialInner,
  dialMarks,
  dialSegment,
  dialValue,
  faceOf,
  formatTime,
  nearestRow,
  nearestTurn,
  parseTime,
  segmentText,
  stepSegment,
  timeKey,
  timeRangeValue,
  timeWheel,
  typeDigit,
  wheelNotch,
  wheelSegments,
  wheelValues,
} from '../src/timePicker.ts';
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
test('a press on a segment opens the face for it, a press beside them the hours of its half', () => {
  assert.equal(dialSegment(1, 0), 1);
  assert.equal(dialSegment(2, 1), 2);
  assert.equal(dialSegment(null, null), 0);
  assert.equal(dialSegment(null, 1), 2);
  assert.equal(faceOf(0), 'hours');
  assert.equal(faceOf(3), 'minutes');
});

// A point on the face, the radius in parts of the face's own radius, at a time on the clock.
const at = (radius: number, hour: number): [number, number] => [radius * Math.sin((hour * Math.PI) / 6), -radius * Math.cos((hour * Math.PI) / 6)];

test('the outer ring of the hours runs from 1 to 12', () => {
  assert.equal(dialValue('hours', ...at(0.8, 0)), 12);
  assert.equal(dialValue('hours', ...at(0.8, 1)), 1);
  assert.equal(dialValue('hours', ...at(0.8, 3)), 3);
  assert.equal(dialValue('hours', ...at(0.95, 11.3)), 11);
});

test('the inner ring of the hours runs from 13 to 23, with 00 at the top', () => {
  assert.equal(dialValue('hours', ...at(0.5, 0)), 0);
  assert.equal(dialValue('hours', ...at(0.5, 1)), 13);
  assert.equal(dialValue('hours', ...at(0.5, 6)), 18);
  assert.equal(dialValue('hours', ...at(0.3, 11.8)), 0);
});

test('the minutes snap to their step and wrap at the top', () => {
  assert.equal(dialValue('minutes', ...at(0.8, 3)), 15);
  assert.equal(dialValue('minutes', ...at(0.8, 7 / 5), 1), 7);
  assert.equal(dialValue('minutes', ...at(0.8, 7 / 5), 15), 0);
  assert.equal(dialValue('minutes', ...at(0.8, 9 / 5), 15), 15);
  assert.equal(dialValue('minutes', ...at(0.8, 59.8 / 5), 1), 0);
  assert.equal(dialValue('minutes', ...at(0.4, 11.4), 5), 55);
});

test('the hand of a value points at its place on the face', () => {
  assert.equal(dialAngle('hours', 3), 90);
  assert.equal(dialAngle('hours', 12), 0);
  assert.equal(dialAngle('hours', 0), 0);
  assert.equal(dialAngle('hours', 15), 90);
  assert.equal(dialAngle('minutes', 45), 270);
  assert.equal(dialInner('hours', 0), true);
  assert.equal(dialInner('hours', 13), true);
  assert.equal(dialInner('hours', 12), false);
  assert.equal(dialInner('minutes', 0), false);
});

test('the hours face carries every hour, the minutes face every fifth minute', () => {
  const hours = dialMarks('hours');
  assert.equal(hours.length, 24);
  assert.equal(hours.filter((m) => m.inner).length, 12);
  const top = hours.find((m) => m.value === 0)!;
  assert.deepEqual([top.text, top.inner, top.x], ['00', true, DIAL.size / 2]);
  assert.equal(hours.find((m) => m.value === 12)!.text, '12');
  assert.deepEqual(dialMarks('minutes').map((m) => m.text), ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']);
});

test('the hand turns the short way round', () => {
  assert.equal(nearestTurn(350, 0), 360);
  assert.equal(nearestTurn(10, 330), -30);
  assert.equal(nearestTurn(725, 90), 810);
});

// A face 200 pixels wide at the corner of the window, and the events a pointer and a wheel send it.
function dialStub() {
  const listeners = new Map<string, (e: unknown) => void>();
  const face = {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }),
    setPointerCapture: () => {},
    addEventListener: (type: string, fn: (e: unknown) => void) => listeners.set(type, fn),
    removeEventListener: (type: string) => listeners.delete(type),
  };
  const send = (type: string, init: Record<string, number>) => {
    const e = { button: 0, pointerId: 1, deltaY: 0, ...init, prevented: false, preventDefault: () => (e.prevented = true) };
    listeners.get(type)?.(e);
    return e.prevented;
  };
  return { face: face as unknown as HTMLElement, send, listening: () => listeners.size };
}

test('a press on the face points at a value, and letting go picks it', () => {
  const dial = dialStub();
  const seen: [number, boolean][] = [];
  attachDial(dial.face, { face: () => 'hours', step: () => 1, point: (v, done) => seen.push([v, done]), turn: () => {} });
  assert.equal(dial.send('pointerdown', { clientX: 180, clientY: 100 }), true);
  dial.send('pointermove', { clientX: 100, clientY: 180 });
  dial.send('pointerup', { clientX: 100, clientY: 180 });
  dial.send('pointermove', { clientX: 20, clientY: 100 });
  assert.deepEqual(seen, [[3, false], [6, false], [6, true]]);
});

test('the wheel over the face turns its hand a step a notch and keeps the page still', () => {
  const dial = dialStub();
  const turns: number[] = [];
  const detach = attachDial(dial.face, { face: () => 'minutes', step: () => 15, point: () => {}, turn: (d) => turns.push(d) });
  assert.equal(dial.send('wheel', { deltaY: -100 }), true);
  dial.send('wheel', { deltaY: 3 });
  dial.send('wheel', { deltaY: 0 });
  assert.deepEqual(turns, [1, -1]);
  detach();
  assert.equal(dial.listening(), 0);
});

test('the time picker speaks every language the components do', () => {
  assert.equal(componentText('de').timePicker.hour, 'Stunden');
  assert.equal(componentText('en').timePicker.to, 'to');
  assert.equal('pick' in componentText('de').timePicker, false);
  assert.equal(componentText('de').timePicker.cancel, 'Abbrechen');
  assert.equal(componentText('de').timePicker.apply, 'Übernehmen');
});

test('a wheel carries every hour, and the minutes on the step', () => {
  assert.deepEqual(wheelValues(0, 8), Array.from({ length: 24 }, (_, i) => i));
  assert.equal(wheelValues(0, 8, 15).length, 24);
  assert.equal(wheelValues(1, 30).length, 60);
  assert.deepEqual(wheelValues(1, 30, 15), [0, 15, 30, 45]);
  assert.deepEqual(wheelValues(1, null, 15), [0, 15, 30, 45]);
});

test('a minute set between two steps keeps a row of its own', () => {
  assert.deepEqual(wheelValues(1, 7, 15), [0, 7, 15, 30, 45]);
});

test('a wheel turns the short way to a value, over the end as well', () => {
  assert.equal(nearestRow(120, 5, 24), 125);
  assert.equal(nearestRow(143, 1, 24), 145);
  assert.equal(nearestRow(120, 23, 24), 119);
  assert.equal(nearestRow(120, 0, 24), 120);
  assert.equal(nearestRow(1, 2, 3), 2);
});

test('a mouse notch turns a wheel one row whatever it reports', () => {
  assert.deepEqual(wheelNotch(0, 100, 0), { rows: 1, rest: 0 });
  assert.deepEqual(wheelNotch(30, -120, 0), { rows: -1, rest: 0 });
  assert.deepEqual(wheelNotch(0, 3, 1), { rows: 1, rest: 0 });
});

test('a trackpad gathers its small moves into rows', () => {
  assert.deepEqual(wheelNotch(0, 15, 0), { rows: 0, rest: 15 });
  assert.deepEqual(wheelNotch(30, 15, 0), { rows: 1, rest: 0 });
  assert.deepEqual(wheelNotch(-30, -15, 0), { rows: -1, rest: 0 });
});
