<script lang="ts" module>
  import type { TimePickerText, TimeSegmentValue } from "@glimstone/core";

  export interface TimeClockProps {
    first: number;
    values: TimeSegmentValue[];
    onValues: (values: TimeSegmentValue[]) => void;
    minuteStep: number;
    disabled: boolean;
    words: TimePickerText;
  }
</script>

<script lang="ts">
  import { clockColumn, clockColumnKey, clockIndex, segmentText, showChosen } from "@glimstone/core";
  import { IconCheck, IconClock } from "./glyphs.js";
  import Popover from "./Popover.svelte";

  // The clock button at the end of one time and the clock it opens: the hours
  // and the minutes on the step's grid, each a listbox. An hour picked keeps
  // the clock open for the minutes, and a minute picked closes it.
  let { first, values, onValues, minuteStep, disabled, words }: TimeClockProps = $props();

  let open = $state(false);
  let button = $state<HTMLButtonElement | null>(null);
  let active = $state([0, 0]);
  const lists: (HTMLDivElement | null)[] = $state([]);
  const columns = $derived([clockColumn(first), clockColumn(first + 1, minuteStep)]);
  // A press on the button while the clock is open closes it on the way down,
  // so the click that follows must not open it again.
  let pressedOpen = false;

  $effect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => lists.forEach((list) => list && showChosen(list)));
    return () => cancelAnimationFrame(frame);
  });

  function show() {
    active = columns.map((options, c) => clockIndex(options, values[first + c] ?? null));
    open = true;
  }

  function onButtonKey(e: KeyboardEvent) {
    pressedOpen = false;
    if (e.key === "ArrowDown" && !open) {
      e.preventDefault();
      show();
    }
  }

  function onButtonClick() {
    const closing = pressedOpen || open;
    pressedOpen = false;
    if (closing) open = false;
    else show();
  }

  function focusOption(c: number, i: number) {
    active = active.map((at, k) => (k === c ? i : at));
    (lists[c]?.children[i] as HTMLElement | undefined)?.focus();
  }

  function pick(c: number, i: number, byKey: boolean) {
    const next = values.map((v, k) => (k === first + c ? columns[c]![i]! : v));
    if (next[first + c] !== values[first + c]) onValues(next);
    active = active.map((at, k) => (k === c ? i : at));
    if (c === 1) {
      button?.focus();
      open = false;
    } else if (byKey) focusOption(1, active[1]!);
  }

  function onColumnKey(c: number, e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(c, active[c]!, true);
    } else if ((e.key === "ArrowRight" && c === 0) || (e.key === "ArrowLeft" && c === 1)) {
      e.preventDefault();
      focusOption(1 - c, active[1 - c]!);
    } else {
      const to = clockColumnKey(columns[c]!.length, active[c]!, e.key);
      if (to === null) return;
      e.preventDefault();
      focusOption(c, to);
    }
  }
</script>

<button
  bind:this={button}
  type="button"
  aria-label={words.pick}
  aria-haspopup="dialog"
  aria-expanded={open}
  {disabled}
  class="glim-time-pick"
  onpointerdown={() => (pressedOpen = open)}
  onkeydown={onButtonKey}
  onclick={onButtonClick}>{@render IconClock()}</button
>
<Popover {open} anchor={button} label={words.pick} onClose={() => (open = false)} class="glim-time-panel">
  {#each columns as options, c (c)}
    <!-- The focus moves over the options, and the list answers their keys. -->
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div bind:this={lists[c]} role="listbox" aria-label={c === 0 ? words.hour : words.minute} class="glim-time-column" onkeydown={(e) => onColumnKey(c, e)}>
      {#each options as value, i (value)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div role="option" aria-selected={values[first + c] === value} tabindex={i === active[c] ? 0 : -1} class="glim-time-option" onclick={() => pick(c, i, false)}>
          {segmentText(value)}<span class="glim-select-check" data-state={values[first + c] === value ? "checked" : undefined}>{@render IconCheck()}</span>
        </div>
      {/each}
    </div>
  {/each}
</Popover>
