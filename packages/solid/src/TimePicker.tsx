import { createEffect, createMemo, createSignal, createUniqueId, For, on, onCleanup, onMount, Show, type JSX } from "solid-js";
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
  class?: string;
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
  class?: string;
}

type SharedProps = Omit<TimePickerProps, "value" | "onChange" | "name">;

export function TimePicker(props: TimePickerProps) {
  const [values, setValues] = useSegments(() => [props.value]);
  return (
    <TimeShell
      {...props}
      data-glim="TimePicker"
      values={values()}
      onValues={(next) => {
        setValues(next);
        const time = formatTime(next);
        if (time !== props.value) props.onChange(time);
      }}
    >
      <Show when={props.name}>{(name) => <input type="hidden" name={name()} value={formatTime(values()) ?? ""} />}</Show>
    </TimeShell>
  );
}

export function TimeRangePicker(props: TimeRangePickerProps) {
  const [values, setValues] = useSegments(() => props.value);
  return (
    <TimeShell
      {...props}
      data-glim="TimeRangePicker"
      values={values()}
      onValues={(next) => {
        setValues(next);
        const span = timeRangeValue(next);
        if (span[0] !== props.value[0] || span[1] !== props.value[1]) props.onChange(span);
      }}
    />
  );
}

/**
 * The segments of one or two times. A time from the app replaces its
 * segments, and so does a null that clears a whole time, but a half-typed
 * time the app only knows as null stays.
 */
function useSegments(times: () => (string | null)[]) {
  const [values, setValues] = createSignal<TimeSegmentValue[]>(times().flatMap(parseTime));
  createEffect(
    on(
      () => times().join("|"),
      () =>
        setValues((now) =>
          times().flatMap((time, i) => {
            const half = now.slice(i * 2, i * 2 + 2);
            return time === null && formatTime(half) === null ? half : parseTime(time);
          }),
        ),
      { defer: true },
    ),
  );
  return [values, setValues] as const;
}

function TimeShell(props: SharedProps & { "data-glim": string; values: TimeSegmentValue[]; onValues: (values: TimeSegmentValue[]) => void; children?: JSX.Element }) {
  const fieldName = useFieldName(() => props.label);
  const words = () => ({ ...TIME_PICKER_TEXT, ...props.text });
  const segments: HTMLSpanElement[] = [];
  const range = () => props.values.length > 2;
  // The segment the clock face edits while it is open.
  const [dial, setDial] = createSignal<number | null>(null);
  // The segment whose wheel takes the focus while the sheet is open.
  const [sheet, setSheet] = createSignal<number | null>(null);
  let typed = "";
  let root!: HTMLDivElement;

  onMount(() =>
    onCleanup(
      wheelSegments(root, (at, deltaY) => {
        const next = props.disabled ? null : timeWheel(props.values, at, deltaY, props.minuteStep ?? 1);
        if (next) props.onValues(next);
        return next !== null;
      }),
    ),
  );

  function focus(at: number) {
    typed = "";
    segments[at]?.focus();
  }

  function onKeyDown(at: number, e: KeyboardEvent) {
    if (props.disabled) return;
    const result = timeKey(props.values, at, e.key, typed, props.minuteStep ?? 1);
    if (!result) return;
    e.preventDefault();
    if (result.values.some((v, i) => v !== props.values[i])) props.onValues(result.values);
    if (result.focus !== at) focus(result.focus);
    else typed = result.buffer;
  }

  // A press beside the segments counts for the hours, as on a text field's padding.
  function pressed(e: MouseEvent) {
    const target = e.target as HTMLElement;
    const segment = target.closest<HTMLSpanElement>(".glim-time-seg");
    const half = target.closest(".glim-time-half");
    return dialSegment(segment ? segments.indexOf(segment) : null, half ? [...root.querySelectorAll(".glim-time-half")].indexOf(half) : null);
  }

  function onMouseDown(e: MouseEvent) {
    if (props.disabled) return;
    const at = pressed(e);
    if (!(e.target as HTMLElement).closest(".glim-time-seg")) {
      e.preventDefault();
      focus(at);
    }
    if (!mediaMatches(SHEET_QUERY)) setDial(at);
  }

  function onClick(e: MouseEvent) {
    if (!props.disabled && mediaMatches(SHEET_QUERY)) setSheet(pressed(e));
  }

  function setSegment(at: number, value: number) {
    if (props.values[at] !== value) props.onValues(props.values.map((v, i) => (i === at ? value : v)));
  }

  const segment = (at: number) => (
    <span
      ref={(el) => (segments[at] = el)}
      role="spinbutton"
      tabIndex={props.disabled ? -1 : 0}
      aria-label={at % 2 === 0 ? words().hour : words().minute}
      aria-valuemin={0}
      aria-valuemax={at % 2 === 0 ? 23 : 59}
      aria-valuenow={props.values[at] ?? undefined}
      aria-valuetext={props.values[at] === null ? undefined : segmentText(props.values[at]!)}
      aria-disabled={props.disabled || undefined}
      data-empty={props.values[at] === null ? "" : undefined}
      data-editing={dial() === at ? "" : undefined}
      class="glim-time-seg"
      onKeyDown={(e) => onKeyDown(at, e)}
      onFocus={() => {
        typed = "";
        if (dial() !== null) setDial(at);
      }}
    >
      {segmentText(props.values[at]!)}
    </span>
  );

  const time = (first: number) => (
    <>
      {segment(first)}
      <span class="glim-time-colon" aria-hidden="true">
        :
      </span>
      {segment(first + 1)}
    </>
  );

  return (
    <>
      <div
        ref={root}
        data-glim={props["data-glim"]}
        role="group"
        aria-label={fieldName()}
        data-disabled={props.disabled ? "" : undefined}
        class={["glim-time", props.class].filter(Boolean).join(" ")}
        onMouseDown={onMouseDown}
        onClick={onClick}
        onFocusOut={(e) => {
          if (!root.contains(e.relatedTarget as Node | null)) setDial(null);
        }}
      >
        <Show when={range()} fallback={time(0)}>
          <For each={[0, 2]}>
            {(first) => (
              <>
                <Show when={first > 0}>
                  <span class="glim-time-to" aria-hidden="true">
                    {words().to}
                  </span>
                </Show>
                <span role="group" aria-label={first === 0 ? words().start : words().end} class="glim-time-half">
                  {time(first)}
                </span>
              </>
            )}
          </For>
        </Show>
        <Show when={dial() !== null}>
          <TimeDial
            anchor={root}
            face={faceOf(dial()!)}
            value={props.values[dial()!] ?? null}
            minuteStep={props.minuteStep ?? 1}
            onPoint={(value, done) => {
              const at = dial()!;
              setSegment(at, value);
              if (!done) return;
              if (at % 2 === 0) focus(at + 1);
              else setDial(null);
            }}
            onTurn={(delta) => {
              const at = dial()!;
              setSegment(at, stepSegment(props.values[at] ?? null, at, delta, at % 2 === 1 ? (props.minuteStep ?? 1) : 1));
            }}
            onClose={() => setDial(null)}
          />
        </Show>
        {props.children}
      </div>
      <Show when={sheet() !== null}>
        <TimeSheet
          title={fieldName() ?? ""}
          words={words()}
          values={props.values}
          focus={sheet()!}
          minuteStep={props.minuteStep ?? 1}
          onApply={props.onValues}
          onClose={() => setSheet(null)}
        />
      </Show>
    </>
  );
}

/** The sheet a press opens on a phone: a wheel for each segment, and the time changes only on Apply. */
function TimeSheet(props: {
  title: string;
  words: TimePickerText;
  values: TimeSegmentValue[];
  focus: number;
  minuteStep: number;
  onApply: (values: TimeSegmentValue[]) => void;
  onClose: () => void;
}) {
  let root!: HTMLDivElement;
  let wheels!: TimeWheels;
  onMount(() => {
    wheels = attachTimeWheels(root, props.values, props.focus, props.minuteStep);
    onCleanup(wheels.detach);
  });
  const wheel = (name: string) => (
    <div class="glim-time-wheel-slot">
      <div role="listbox" tabIndex={0} aria-label={name} class="glim-time-wheel" />
    </div>
  );
  const pair = () => (
    <div class="glim-time-wheels-pair">
      {wheel(props.words.hour)}
      <span class="glim-time-colon" aria-hidden="true">
        :
      </span>
      {wheel(props.words.minute)}
    </div>
  );
  return (
    <Sheet
      open
      title={props.title}
      text={{ cancel: props.words.cancel, close: props.words.cancel }}
      actions={[{ label: props.words.apply, labelKey: "apply", glyph: <IconCheck />, primary: true, onClick: () => props.onApply(wheels.values()) }]}
      onClose={props.onClose}
    >
      <div ref={root} class="glim-time-wheels">
        <Show when={props.values.length > 2} fallback={pair()}>
          <For each={[props.words.start, props.words.end]}>
            {(name) => (
              <div role="group" aria-label={name} class="glim-time-wheels-half">
                <span class="glim-time-wheels-name" aria-hidden="true">
                  {name}
                </span>
                {pair()}
              </div>
            )}
          </For>
        </Show>
      </div>
    </Sheet>
  );
}

/**
 * The clock face over a time field, a pointer aid on top of the segments: it
 * floats beside the field without the focus and is hidden from a screen
 * reader, since the segments it edits are the controls.
 */
function TimeDial(props: {
  anchor: HTMLElement;
  face: ClockFace;
  value: number | null;
  minuteStep: number;
  onPoint: (value: number, done: boolean) => void;
  onTurn: (delta: 1 | -1) => void;
  onClose: () => void;
}) {
  let panel!: HTMLDivElement;
  let plate!: SVGSVGElement;
  const id = createUniqueId();
  const middle = DIAL.size / 2;
  const marks = () => dialMarks(props.face);
  // The hand keeps the turn it stands at, so the next value is reached the short way round.
  const turned = createMemo<number>((before) => (props.value === null ? before : nearestTurn(before, dialAngle(props.face, props.value))), 0);
  const reach = () => (props.value !== null && dialInner(props.face, props.value) ? DIAL.inner : DIAL.outer);

  onMount(() => {
    onCleanup(floatBeside(panel, props.anchor, anchorName(id), () => props.onClose()));
    onCleanup(
      attachDial(plate, {
        face: () => props.face,
        step: () => props.minuteStep,
        point: (value, done) => props.onPoint(value, done),
        turn: (delta) => props.onTurn(delta),
      }),
    );
  });

  return (
    <div ref={panel} popover="manual" aria-hidden="true" data-face={props.face} class="glim-popover glim-time-dial">
      <svg ref={plate} viewBox={`0 0 ${DIAL.size} ${DIAL.size}`}>
        <circle class="glim-time-dial-plate" cx={middle} cy={middle} r={middle} />
        <Show when={props.value !== null}>
          <g class="glim-time-dial-hand" data-value={props.value!} style={{ transform: `rotate(${turned()}deg)` }}>
            <line x1={middle} y1={middle} x2={middle} y2={middle - reach()} />
            <circle cx={middle} cy={middle - reach()} r={reach() === DIAL.inner ? 14 : 16} />
            <Show when={!marks().some((m) => m.value === props.value)}>
              <circle class="glim-time-dial-dot" cx={middle} cy={middle - reach()} r={2} />
            </Show>
          </g>
        </Show>
        <circle class="glim-time-dial-hub" cx={middle} cy={middle} r={3} />
        <Show when={props.face} keyed>
          {(face) => (
            <g class="glim-time-dial-marks">
              <For each={dialMarks(face)}>
                {(m) => (
                  <g class="glim-time-dial-mark" data-value={m.value} data-inner={m.inner ? "" : undefined} data-chosen={m.value === props.value ? "" : undefined}>
                    <text x={m.x} y={m.y}>
                      {m.text}
                    </text>
                  </g>
                )}
              </For>
            </g>
          )}
        </Show>
      </svg>
    </div>
  );
}
