import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import {
  DIAL,
  SHEET_QUERY,
  TIME_PICKER_TEXT,
  anchorName,
  attachDial,
  attachTimeWheels,
  dialAngle,
  dialInner,
  dialMarks,
  dialSegment,
  faceOf,
  floatBeside,
  formatTime,
  mediaMatches,
  nearestTurn,
  parseTime,
  segmentText,
  stepSegment,
  timeKey,
  timeRangeValue,
  timeWheel,
  wheelSegments,
  type ClockFace,
  type TimePickerText,
  type TimeSegmentValue,
  type TimeWheels,
} from "@glimstone/core";
import { useFieldName } from "./fieldName.ts";
import { IconCheck } from "./glyphs.tsx";
import { Sheet } from "./Sheet.tsx";

export type { TimePickerText } from "@glimstone/core";

// A time of day in one field of two segments, hours and minutes, and a span
// of two times in one field. Each segment is a spin button: the arrows and the
// wheel count it round the clock, digits type it and move on once it is full,
// Backspace empties it. A press into the field opens a clock face beside it,
// whose hand picks the hours and then the minutes, or on a phone a sheet with a
// wheel for each segment, whose Apply hands the time over. A time is data, so
// the segments run left to right in every language. Inside a FieldRow the row
// names it.

export interface TimePickerProps {
  label?: string;
  /** The time as "08:30", or null while a segment is empty. */
  value: string | null;
  onChange: (value: string | null) => void;
  /** How far an arrow moves the minutes. */
  minuteStep?: number;
  /** The name the time is sent under in a form. */
  name?: string;
  disabled?: boolean;
  /** The segments' names and the sheet's buttons. English where left out. */
  text?: Partial<TimePickerText>;
  className?: string;
}

export interface TimeRangePickerProps {
  label?: string;
  /** The start and the end as "08:00", each null while one of its segments is empty. */
  value: [string | null, string | null];
  onChange: (value: [string | null, string | null]) => void;
  /** How far an arrow moves the minutes. */
  minuteStep?: number;
  disabled?: boolean;
  /** The segments' names, the halves', the word between them and the sheet's buttons. English where left out. */
  text?: Partial<TimePickerText>;
  className?: string;
}

type SharedProps = Omit<TimePickerProps, "value" | "onChange" | "name">;

export function TimePicker({ value, onChange, name, ...shared }: TimePickerProps) {
  const [values, setValues] = useSegments([value]);
  return (
    <TimeShell
      {...shared}
      data-glim="TimePicker"
      values={values}
      onValues={(next) => {
        setValues(next);
        const time = formatTime(next);
        if (time !== value) onChange(time);
      }}
    >
      {name && <input type="hidden" name={name} value={formatTime(values) ?? ""} />}
    </TimeShell>
  );
}

export function TimeRangePicker({ value, onChange, ...shared }: TimeRangePickerProps) {
  const [values, setValues] = useSegments(value);
  return (
    <TimeShell
      {...shared}
      data-glim="TimeRangePicker"
      values={values}
      onValues={(next) => {
        setValues(next);
        const span = timeRangeValue(next);
        if (span[0] !== value[0] || span[1] !== value[1]) onChange(span);
      }}
    />
  );
}

/**
 * The segments of one or two times. A time from the app replaces its
 * segments, and so does a null that clears a whole time, but a half-typed
 * time the app only knows as null stays.
 */
function useSegments(times: (string | null)[]) {
  const [values, setValues] = useState<TimeSegmentValue[]>(() => times.flatMap(parseTime));
  const key = times.join("|");
  useEffect(() => {
    setValues((now) =>
      times.flatMap((time, i) => {
        const half = now.slice(i * 2, i * 2 + 2);
        return time === null && formatTime(half) === null ? half : parseTime(time);
      }),
    );
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return [values, setValues] as const;
}

function TimeShell({
  "data-glim": glim,
  label,
  values,
  onValues,
  minuteStep = 1,
  disabled = false,
  text,
  className,
  children,
}: SharedProps & { "data-glim": string; values: TimeSegmentValue[]; onValues: (values: TimeSegmentValue[]) => void; children?: ReactNode }) {
  const fieldName = useFieldName(label);
  const words = { ...TIME_PICKER_TEXT, ...text };
  const typed = useRef("");
  const root = useRef<HTMLDivElement>(null);
  const segments = useRef<(HTMLSpanElement | null)[]>([]);
  const range = values.length > 2;
  // The segment the clock face edits while it is open.
  const [dial, setDial] = useState<number | null>(null);
  // The segment whose wheel takes the focus while the sheet is open.
  const [sheet, setSheet] = useState<number | null>(null);
  // Wheel notches come faster than React draws, so each counts on from the values handed out last.
  const now = useRef(values);
  useLayoutEffect(() => {
    now.current = values;
  }, [values]);
  function hand(next: TimeSegmentValue[]) {
    now.current = next;
    onValues(next);
  }
  const wheel = useRef<(at: number, deltaY: number) => boolean>(() => false);
  useLayoutEffect(() => {
    wheel.current = (at, deltaY) => {
      const next = disabled ? null : timeWheel(now.current, at, deltaY, minuteStep);
      if (next) hand(next);
      return next !== null;
    };
  });
  useEffect(() => wheelSegments(root.current!, (at, deltaY) => wheel.current(at, deltaY)), []);

  function focus(at: number) {
    typed.current = "";
    segments.current[at]?.focus();
  }

  function onKeyDown(at: number, e: KeyboardEvent<HTMLSpanElement>) {
    if (disabled) return;
    const result = timeKey(values, at, e.key, typed.current, minuteStep);
    if (!result) return;
    e.preventDefault();
    if (result.values.some((v, i) => v !== values[i])) onValues(result.values);
    if (result.focus !== at) focus(result.focus);
    else typed.current = result.buffer;
  }

  // A press beside the segments counts for the hours, as on a text field's padding.
  function pressed(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    const segment = target.closest<HTMLSpanElement>(".glim-time-seg");
    const half = target.closest(".glim-time-half");
    return dialSegment(segment ? segments.current.indexOf(segment) : null, half ? [...root.current!.querySelectorAll(".glim-time-half")].indexOf(half) : null);
  }

  function onMouseDown(e: MouseEvent<HTMLDivElement>) {
    if (disabled) return;
    const at = pressed(e);
    if (!(e.target as HTMLElement).closest(".glim-time-seg")) {
      e.preventDefault();
      focus(at);
    }
    if (!mediaMatches(SHEET_QUERY)) setDial(at);
  }

  function onClick(e: MouseEvent<HTMLDivElement>) {
    if (!disabled && mediaMatches(SHEET_QUERY)) setSheet(pressed(e));
  }

  function setSegment(at: number, value: number) {
    if (now.current[at] !== value) hand(now.current.map((v, i) => (i === at ? value : v)));
  }

  const segment = (at: number) => (
    <span
      ref={(el) => {
        segments.current[at] = el;
      }}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={at % 2 === 0 ? words.hour : words.minute}
      aria-valuemin={0}
      aria-valuemax={at % 2 === 0 ? 23 : 59}
      aria-valuenow={values[at] ?? undefined}
      aria-valuetext={values[at] === null ? undefined : segmentText(values[at]!)}
      aria-disabled={disabled || undefined}
      data-empty={values[at] === null ? "" : undefined}
      data-editing={dial === at ? "" : undefined}
      className="glim-time-seg"
      onKeyDown={(e) => onKeyDown(at, e)}
      onFocus={() => {
        typed.current = "";
        if (dial !== null) setDial(at);
      }}
    >
      {segmentText(values[at]!)}
    </span>
  );

  const time = (first: number) => (
    <>
      {segment(first)}
      <span className="glim-time-colon" aria-hidden="true">
        :
      </span>
      {segment(first + 1)}
    </>
  );

  return (
    <>
      <div
        ref={root}
        data-glim={glim}
        role="group"
        aria-label={fieldName}
        data-disabled={disabled ? "" : undefined}
        className={["glim-time", className].filter(Boolean).join(" ")}
        onMouseDown={onMouseDown}
        onClick={onClick}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setDial(null);
        }}
      >
        {range
          ? [0, 2].map((first) => (
              <Fragment key={first}>
                {first > 0 && (
                  <span className="glim-time-to" aria-hidden="true">
                    {words.to}
                  </span>
                )}
                <span role="group" aria-label={first === 0 ? words.start : words.end} className="glim-time-half">
                  {time(first)}
                </span>
              </Fragment>
            ))
          : time(0)}
        {dial !== null && (
          <TimeDial
            anchor={root.current!}
            face={faceOf(dial)}
            value={values[dial] ?? null}
            minuteStep={minuteStep}
            onPoint={(value, done) => {
              setSegment(dial, value);
              if (!done) return;
              if (dial % 2 === 0) focus(dial + 1);
              else setDial(null);
            }}
            onTurn={(delta) => setSegment(dial, stepSegment(now.current[dial] ?? null, dial, delta, dial % 2 === 1 ? minuteStep : 1))}
            onClose={() => setDial(null)}
          />
        )}
        {children}
      </div>
      {sheet !== null && (
        <TimeSheet
          title={fieldName ?? ""}
          words={words}
          values={values}
          focus={sheet}
          minuteStep={minuteStep}
          onApply={onValues}
          onClose={() => setSheet(null)}
        />
      )}
    </>
  );
}

/** The sheet a press opens on a phone: a wheel for each segment, and the time changes only on Apply. */
function TimeSheet({
  title,
  words,
  values,
  focus,
  minuteStep,
  onApply,
  onClose,
}: {
  title: string;
  words: TimePickerText;
  values: TimeSegmentValue[];
  focus: number;
  minuteStep: number;
  onApply: (values: TimeSegmentValue[]) => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const wheels = useRef<TimeWheels>(null);
  useLayoutEffect(() => {
    wheels.current = attachTimeWheels(root.current!, values, focus, minuteStep);
    return () => wheels.current!.detach();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const wheel = (name: string) => (
    <div className="glim-time-wheel-slot">
      <div role="listbox" tabIndex={0} aria-label={name} className="glim-time-wheel" />
    </div>
  );
  const pair = (
    <div className="glim-time-wheels-pair">
      {wheel(words.hour)}
      <span className="glim-time-colon" aria-hidden="true">
        :
      </span>
      {wheel(words.minute)}
    </div>
  );
  return (
    <Sheet
      open
      title={title}
      text={{ cancel: words.cancel, close: words.cancel }}
      actions={[{ label: words.apply, labelKey: "apply", glyph: <IconCheck />, primary: true, onClick: () => onApply(wheels.current!.values()) }]}
      onClose={onClose}
    >
      <div ref={root} className="glim-time-wheels">
        {values.length > 2
          ? [words.start, words.end].map((name) => (
              <div key={name} role="group" aria-label={name} className="glim-time-wheels-half">
                <span className="glim-time-wheels-name" aria-hidden="true">
                  {name}
                </span>
                {pair}
              </div>
            ))
          : pair}
      </div>
    </Sheet>
  );
}

/**
 * The clock face over a time field, a pointer aid on top of the segments: it
 * floats beside the field without the focus and is hidden from a screen
 * reader, since the segments it edits are the controls.
 */
function TimeDial({
  anchor,
  face,
  value,
  minuteStep,
  onPoint,
  onTurn,
  onClose,
}: {
  anchor: HTMLElement;
  face: ClockFace;
  value: number | null;
  minuteStep: number;
  onPoint: (value: number, done: boolean) => void;
  onTurn: (delta: 1 | -1) => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const plate = useRef<SVGSVGElement>(null);
  const id = useId();
  const latest = useRef({ face, minuteStep, onPoint, onTurn, onClose });
  useLayoutEffect(() => {
    latest.current = { face, minuteStep, onPoint, onTurn, onClose };
  });
  useLayoutEffect(() => floatBeside(panel.current!, anchor, anchorName(id), () => latest.current.onClose()), [anchor, id]);
  useEffect(
    () =>
      attachDial(plate.current!, {
        face: () => latest.current.face,
        step: () => latest.current.minuteStep,
        point: (v, done) => latest.current.onPoint(v, done),
        turn: (delta) => latest.current.onTurn(delta),
      }),
    [],
  );
  // The hand keeps the turn it stands at, so the next value is reached the short way round.
  const turned = useRef(0);
  if (value !== null) turned.current = nearestTurn(turned.current, dialAngle(face, value));
  const reach = value !== null && dialInner(face, value) ? DIAL.inner : DIAL.outer;
  const marks = dialMarks(face);
  const middle = DIAL.size / 2;
  return (
    <div ref={panel} popover="manual" aria-hidden="true" data-face={face} className="glim-popover glim-time-dial">
      <svg ref={plate} viewBox={`0 0 ${DIAL.size} ${DIAL.size}`}>
        <circle className="glim-time-dial-plate" cx={middle} cy={middle} r={middle} />
        {value !== null && (
          <g className="glim-time-dial-hand" data-value={value} style={{ transform: `rotate(${turned.current}deg)` }}>
            <line x1={middle} y1={middle} x2={middle} y2={middle - reach} />
            <circle cx={middle} cy={middle - reach} r={reach === DIAL.inner ? 14 : 16} />
            {!marks.some((m) => m.value === value) && <circle className="glim-time-dial-dot" cx={middle} cy={middle - reach} r={2} />}
          </g>
        )}
        <circle className="glim-time-dial-hub" cx={middle} cy={middle} r={3} />
        <g key={face} className="glim-time-dial-marks">
          {marks.map((m) => (
            <g key={m.value} className="glim-time-dial-mark" data-value={m.value} data-inner={m.inner ? "" : undefined} data-chosen={m.value === value ? "" : undefined}>
              <text x={m.x} y={m.y}>
                {m.text}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
