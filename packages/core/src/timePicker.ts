// A time of day typed or counted into segments, hours and minutes on the
// 24-hour clock, and a span of two such times in one field. A time travels as
// "08:30", so an app never handles the segments; a time with a segment still
// empty is no time at all. The segments are a flat list, hours at the even
// places and minutes at the odd ones, so one set of keys serves both forms.

import { en } from "./componentLocales/en.ts";

export interface TimePickerText {
  /** The accessible names of the two segments. */
  hour: string;
  minute: string;
  /** The names of the two halves of a span, and the word between them. */
  start: string;
  end: string;
  to: string;
}

export const TIME_PICKER_TEXT: TimePickerText = en.timePicker;

/** What an empty segment shows. */
export const TIME_EMPTY = "--";

/** A segment's value, or null while it is empty. */
export type TimeSegmentValue = number | null;

const limit = (at: number) => (at % 2 === 0 ? 24 : 60);

/** "08:30" as its two segments, or both empty for anything that is no time. */
export function parseTime(value: string | null | undefined): [TimeSegmentValue, TimeSegmentValue] {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value ?? "");
  if (!m) return [null, null];
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour < 24 && minute < 60 ? [hour, minute] : [null, null];
}

/** The time as "08:30" once both segments hold a number, otherwise null. */
export function formatTime([hour, minute]: readonly TimeSegmentValue[]): string | null {
  if (hour === null || hour === undefined || minute === null || minute === undefined) return null;
  return `${pad(hour)}:${pad(minute)}`;
}

/** A span's start and end, each null while one of its segments is empty. */
export function timeRangeValue(values: readonly TimeSegmentValue[]): [string | null, string | null] {
  return [formatTime(values.slice(0, 2)), formatTime(values.slice(2, 4))];
}

/** A segment as it reads in the field, two digits or the empty mark. */
export function segmentText(value: TimeSegmentValue): string {
  return value === null ? TIME_EMPTY : pad(value);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * The segment at `at` counted up or down by `step`, round the clock: past 59
 * minutes comes 0, before 0 hours comes 23. An empty segment starts from 0
 * going up and from the last step going down. Minutes land on the step's grid.
 */
export function stepSegment(value: TimeSegmentValue, at: number, delta: 1 | -1, step = 1): number {
  const top = limit(at);
  if (value === null) return delta > 0 ? 0 : top - step;
  const onGrid = delta > 0 ? Math.floor(value / step) * step + step : Math.ceil(value / step) * step - step;
  return ((onGrid % top) + top) % top;
}

export interface TypedDigit {
  value: number;
  /** The digits typed into the segment so far, kept for the next key. */
  buffer: string;
  /** The segment is full and the focus moves on. */
  done: boolean;
}

/**
 * A digit typed into the segment at `at`. The first digit stands alone and
 * waits for a second, unless no second could follow it, as a 3 in the hours.
 * A second digit that would run past the clock starts the segment over.
 */
export function typeDigit(at: number, buffer: string, digit: number): TypedDigit {
  const top = limit(at);
  if (buffer.length === 1) {
    const both = Number(buffer) * 10 + digit;
    if (both < top) return { value: both, buffer: "", done: true };
  }
  if (digit * 10 >= top) return { value: digit, buffer: "", done: true };
  return { value: digit, buffer: String(digit), done: false };
}

export interface TimeKeyResult {
  values: TimeSegmentValue[];
  /** The digits typed so far into the segment that keeps the focus. */
  buffer: string;
  /** The segment that has the focus after the key. */
  focus: number;
}

/**
 * What a key does in the segment at `at`: the arrows up and down count it,
 * sideways they move between the segments, Home and End go to its ends,
 * digits type it and move on once it is full, and Backspace empties it or, in
 * an empty one, steps back. A key it does not take gives null, for the page.
 */
export function timeKey(values: readonly TimeSegmentValue[], at: number, key: string, buffer: string, minuteStep = 1): TimeKeyResult | null {
  const step = at % 2 === 1 ? minuteStep : 1;
  const last = values.length - 1;
  const set = (value: TimeSegmentValue, focus = at, typed = ""): TimeKeyResult => ({
    values: values.map((v, i) => (i === at ? value : v)),
    buffer: typed,
    focus,
  });
  const move = (focus: number): TimeKeyResult => ({ values: [...values], buffer: "", focus: Math.min(last, Math.max(0, focus)) });
  const value = values[at] ?? null;
  if (/^\d$/.test(key)) {
    const digit = typeDigit(at, buffer, Number(key));
    return set(digit.value, digit.done ? Math.min(last, at + 1) : at, digit.buffer);
  }
  switch (key) {
    case "ArrowUp":
      return set(stepSegment(value, at, 1, step));
    case "ArrowDown":
      return set(stepSegment(value, at, -1, step));
    case "Home":
      return set(0);
    case "End":
      return set(limit(at) - step);
    case "ArrowRight":
      return move(at + 1);
    case "ArrowLeft":
      return move(at - 1);
    case ":":
    case ".":
      return at % 2 === 0 ? move(at + 1) : null;
    case "Backspace":
    case "Delete":
      return value === null ? move(at - 1) : set(null);
    default:
      return null;
  }
}


/**
 * The segments after a wheel notch over the segment at `at`: up counts it
 * later and down earlier, as the arrows do. Only the sign is read, since a
 * trackpad reports fractions. A wheel that moves only sideways gives null and
 * leaves the page to scroll.
 */
export function timeWheel(values: readonly TimeSegmentValue[], at: number, deltaY: number, minuteStep = 1): TimeSegmentValue[] | null {
  if (deltaY === 0) return null;
  return timeKey(values, at, deltaY < 0 ? "ArrowUp" : "ArrowDown", "", minuteStep)!.values;
}

/**
 * Lets the wheel count a segment of the field at `root` while that segment
 * has the focus, as in a number field (rule 14), so a page scrolled past the
 * field never changes it. `count` says whether it counted, and only then does
 * the page stay still. Returns the detach.
 */
export function wheelSegments(root: HTMLElement, count: (at: number, deltaY: number) => boolean): () => void {
  const onWheel = (e: WheelEvent) => {
    const segment = (e.target as Element).closest(".glim-time-seg");
    if (!segment || segment !== root.ownerDocument.activeElement) return;
    if (count([...root.querySelectorAll(".glim-time-seg")].indexOf(segment), e.deltaY)) e.preventDefault();
  };
  root.addEventListener("wheel", onWheel, { passive: false });
  return () => root.removeEventListener("wheel", onWheel);
}

/** Which of the clock's two faces stands open: the hours or the minutes. */
export type ClockFace = "hours" | "minutes";

/**
 * The clock face's grid, in the units of its viewBox: the side of the square,
 * and the radii the outer and the inner ring of numbers stand on. The hours
 * put 1 to 12 on the outer ring and 13 to 23 and 00 on the inner one.
 */
export const DIAL = { size: 200, outer: 80, inner: 52 } as const;

const RING_SPLIT = (DIAL.outer + DIAL.inner) / DIAL.size;

/**
 * The segment a press into the field opens the face for: the segment pressed,
 * or the hours of the half the press landed in, the first one beside both.
 */
export function dialSegment(pressed: number | null, half: number | null): number {
  return pressed ?? (half ?? 0) * 2;
}

/** The face that edits the segment at `at`. */
export function faceOf(at: number): ClockFace {
  return at % 2 === 0 ? "hours" : "minutes";
}

/**
 * The value at a point on the face, measured from its centre in parts of its
 * radius, y running down. An hour comes from the ring the point is nearer,
 * and a minute snaps to the step's grid.
 */
export function dialValue(face: ClockFace, x: number, y: number, minuteStep = 1): number {
  const turn = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
  if (face === "minutes") {
    const minute = Math.round(turn / 6 / minuteStep) * minuteStep;
    return minute >= 60 ? 0 : minute;
  }
  const hour = Math.round(turn / 30) % 12;
  if (Math.hypot(x, y) < RING_SPLIT) return hour === 0 ? 0 : hour + 12;
  return hour === 0 ? 12 : hour;
}

/** Where the hand points for a value, in degrees clockwise from the top. */
export function dialAngle(face: ClockFace, value: number): number {
  return face === "minutes" ? value * 6 : (value % 12) * 30;
}

/** Whether a value stands on the inner ring, as 00 and 13 to 23 do. */
export function dialInner(face: ClockFace, value: number): boolean {
  return face === "hours" && (value === 0 || value > 12);
}

export interface DialMark {
  value: number;
  text: string;
  /** Its centre in the face's viewBox. */
  x: number;
  y: number;
  inner: boolean;
}

/** The numbers a face carries: every hour on two rings, or every fifth minute. */
export function dialMarks(face: ClockFace): DialMark[] {
  const values = face === "hours" ? Array.from({ length: 24 }, (_, i) => i) : Array.from({ length: 12 }, (_, i) => i * 5);
  return values.map((value) => {
    const inner = dialInner(face, value);
    const radius = inner ? DIAL.inner : DIAL.outer;
    const angle = (dialAngle(face, value) * Math.PI) / 180;
    return {
      value,
      text: face === "hours" && !inner ? String(value) : segmentText(value),
      x: round(DIAL.size / 2 + radius * Math.sin(angle)),
      y: round(DIAL.size / 2 - radius * Math.cos(angle)),
      inner,
    };
  });
}

const round = (n: number) => Math.round(n * 100) / 100;

/** The turn closest to `from` that points where `to` does, so the hand never spins the long way round. */
export function nearestTurn(from: number, to: number): number {
  return to + 360 * Math.round((from - to) / 360);
}

export interface DialHandlers {
  face: () => ClockFace;
  step: () => number;
  /** The value under the pointer while it presses, `done` once it lets go. */
  point: (value: number, done: boolean) => void;
  /** A wheel notch: 1 turns the hand on, -1 back. */
  turn: (delta: 1 | -1) => void;
}

/**
 * Lets the pointer and the wheel work the clock face at `face`. A press and a
 * drag point the hand and letting go picks; the press is kept from the field,
 * so the focus stays in its segment. A wheel notch turns the hand a step, and
 * the page stays still under it. Returns the detach.
 */
export function attachDial(face: Element, on: DialHandlers): () => void {
  let pressed = false;
  const valueAt = (e: PointerEvent) => {
    const r = face.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
    const y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    return dialValue(on.face(), x, y, on.step());
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    pressed = true;
    face.setPointerCapture(e.pointerId);
    on.point(valueAt(e), false);
  };
  const move = (e: PointerEvent) => {
    if (pressed) on.point(valueAt(e), false);
  };
  const up = (e: PointerEvent) => {
    if (!pressed) return;
    pressed = false;
    on.point(valueAt(e), true);
  };
  const cancel = () => (pressed = false);
  const wheel = (e: WheelEvent) => {
    if (e.deltaY === 0) return;
    e.preventDefault();
    on.turn(e.deltaY < 0 ? 1 : -1);
  };
  const listeners: [string, (e: never) => void][] = [
    ["pointerdown", down],
    ["pointermove", move],
    ["pointerup", up],
    ["pointercancel", cancel],
    ["wheel", wheel],
  ];
  for (const [type, fn] of listeners) face.addEventListener(type, fn as EventListener, { passive: false });
  return () => {
    for (const [type, fn] of listeners) face.removeEventListener(type, fn as EventListener);
  };
}
