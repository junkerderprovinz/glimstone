<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { TimePickerText, TimeSegmentValue } from "@glimstone/core";

  export interface TimeShellProps {
    "data-glim": string;
    label?: string;
    values: TimeSegmentValue[];
    onValues: (values: TimeSegmentValue[]) => void;
    minuteStep?: number;
    disabled?: boolean;
    text?: Partial<TimePickerText>;
    class?: string;
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { SHEET_QUERY, TIME_PICKER_TEXT, dialSegment, faceOf, mediaMatches, segmentText, stepSegment, timeKey, timeWheel, wheelSegments } from "@glimstone/core";
  import { useFieldName } from "./fieldName.js";
  import TimeDial from "./TimeDial.svelte";
  import TimeSheet from "./TimeSheet.svelte";

  // The field TimePicker and TimeRangePicker share: one or two times, each two
  // segments, whose keys, wheel, clock face and phone sheet come from
  // timePicker.ts in the core.
  let { "data-glim": glim, label, values, onValues, minuteStep = 1, disabled = false, text, class: className, children }: TimeShellProps = $props();

  const fieldName = useFieldName(() => label);
  const words = $derived({ ...TIME_PICKER_TEXT, ...text });
  const range = $derived(values.length > 2);
  const segments: HTMLSpanElement[] = [];
  // The segment the clock face edits while it is open.
  let dial = $state<number | null>(null);
  // The segment whose wheel takes the focus while the sheet is open.
  let sheet = $state<number | null>(null);
  let typed = "";
  let root = $state<HTMLDivElement | null>(null);

  $effect(() =>
    wheelSegments(root!, (at, deltaY) => {
      const next = disabled ? null : timeWheel(values, at, deltaY, minuteStep);
      if (next) onValues(next);
      return next !== null;
    }),
  );

  function focus(at: number) {
    typed = "";
    segments[at]?.focus();
  }

  function onKeyDown(at: number, e: KeyboardEvent) {
    if (disabled) return;
    const result = timeKey(values, at, e.key, typed, minuteStep);
    if (!result) return;
    e.preventDefault();
    if (result.values.some((v, i) => v !== values[i])) onValues(result.values);
    if (result.focus !== at) focus(result.focus);
    else typed = result.buffer;
  }

  // A press beside the segments counts for the hours, as on a text field's padding.
  function pressed(e: MouseEvent) {
    const target = e.target as HTMLElement;
    const segment = target.closest<HTMLSpanElement>(".glim-time-seg");
    const half = target.closest(".glim-time-half");
    return dialSegment(segment ? segments.indexOf(segment) : null, half ? [...root!.querySelectorAll(".glim-time-half")].indexOf(half) : null);
  }

  function onMouseDown(e: MouseEvent) {
    if (disabled) return;
    const at = pressed(e);
    if (!(e.target as HTMLElement).closest(".glim-time-seg")) {
      e.preventDefault();
      focus(at);
    }
    if (!mediaMatches(SHEET_QUERY)) dial = at;
  }

  function onClick(e: MouseEvent) {
    if (!disabled && mediaMatches(SHEET_QUERY)) sheet = pressed(e);
  }

  function setSegment(at: number, value: number) {
    if (values[at] !== value) onValues(values.map((v, i) => (i === at ? value : v)));
  }

  function onPoint(value: number, done: boolean) {
    const at = dial!;
    setSegment(at, value);
    if (!done) return;
    if (at % 2 === 0) focus(at + 1);
    else dial = null;
  }

  function onTurn(delta: 1 | -1) {
    const at = dial!;
    setSegment(at, stepSegment(values[at] ?? null, at, delta, at % 2 === 1 ? minuteStep : 1));
  }
</script>

{#snippet segment(at: number)}
  <span
    bind:this={segments[at]}
    role="spinbutton"
    tabindex={disabled ? -1 : 0}
    aria-label={at % 2 === 0 ? words.hour : words.minute}
    aria-valuemin={0}
    aria-valuemax={at % 2 === 0 ? 23 : 59}
    aria-valuenow={values[at] ?? undefined}
    aria-valuetext={values[at] === null ? undefined : segmentText(values[at]!)}
    aria-disabled={disabled || undefined}
    data-empty={values[at] === null ? "" : undefined}
    data-editing={dial === at ? "" : undefined}
    class="glim-time-seg"
    onkeydown={(e) => onKeyDown(at, e)}
    onfocus={() => {
      typed = "";
      if (dial !== null) dial = at;
    }}>{segmentText(values[at]!)}</span
  >
{/snippet}

{#snippet time(first: number)}
  {@render segment(first)}<span class="glim-time-colon" aria-hidden="true">:</span>{@render segment(first + 1)}
{/snippet}

<!-- The press on the group opens the clock face or the sheet and hands the focus to a segment, which takes the keys. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
<div
  bind:this={root}
  data-glim={glim}
  role="group"
  aria-label={fieldName()}
  data-disabled={disabled ? "" : undefined}
  class={["glim-time", className].filter(Boolean).join(" ")}
  onmousedown={onMouseDown}
  onclick={onClick}
  onfocusout={(e) => {
    if (!root!.contains(e.relatedTarget as Node | null)) dial = null;
  }}
>
  {#if range}
    {#each [0, 2] as first (first)}
      {#if first > 0}<span class="glim-time-to" aria-hidden="true">{words.to}</span>{/if}
      <span role="group" aria-label={first === 0 ? words.start : words.end} class="glim-time-half">{@render time(first)}</span>
    {/each}
  {:else}
    {@render time(0)}
  {/if}
  {#if dial !== null}
    <TimeDial anchor={root!} face={faceOf(dial)} value={values[dial] ?? null} {minuteStep} {onPoint} {onTurn} onClose={() => (dial = null)} />
  {/if}
  {@render children?.()}
</div>
{#if sheet !== null}
  <TimeSheet title={fieldName() ?? ""} {words} {values} focus={sheet} {minuteStep} onApply={onValues} onClose={() => (sheet = null)} />
{/if}
