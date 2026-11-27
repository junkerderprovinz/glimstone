<script lang="ts" module>
  import type { ClockFace } from "@glimstone/core";

  export interface TimeDialProps {
    anchor: HTMLElement;
    face: ClockFace;
    value: number | null;
    minuteStep: number;
    onPoint: (value: number, done: boolean) => void;
    onTurn: (delta: 1 | -1) => void;
    onClose: () => void;
  }
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import { DIAL, anchorName, attachDial, dialAngle, dialInner, dialMarks, floatBeside, nearestTurn } from "@glimstone/core";

  // The clock face over a time field, a pointer aid on top of the segments:
  // it floats beside the field without the focus and is hidden from a screen
  // reader, since the segments it edits are the controls.
  let { anchor, face, value, minuteStep, onPoint, onTurn, onClose }: TimeDialProps = $props();

  let panel: HTMLDivElement;
  let plate: SVGSVGElement;
  const id = $props.id();
  const middle = DIAL.size / 2;
  const marks = $derived(dialMarks(face));
  const reach = $derived(value !== null && dialInner(face, value) ? DIAL.inner : DIAL.outer);
  // The hand keeps the turn it stands at, so the next value is reached the short way round.
  let turned = $state(0);
  $effect.pre(() => {
    if (value !== null) turned = nearestTurn(untrack(() => turned), dialAngle(face, value));
  });

  $effect(() => {
    const unfloat = floatBeside(panel, untrack(() => anchor), anchorName(id), () => onClose());
    const unattach = attachDial(plate, {
      face: () => face,
      step: () => minuteStep,
      point: (v, done) => onPoint(v, done),
      turn: (delta) => onTurn(delta),
    });
    return () => {
      unfloat();
      unattach();
    };
  });
</script>

<div bind:this={panel} popover="manual" aria-hidden="true" data-face={face} class="glim-popover glim-time-dial">
  <svg bind:this={plate} viewBox="0 0 {DIAL.size} {DIAL.size}">
    <circle class="glim-time-dial-plate" cx={middle} cy={middle} r={middle} />
    {#if value !== null}
      <g class="glim-time-dial-hand" data-value={value} style:transform="rotate({turned}deg)">
        <line x1={middle} y1={middle} x2={middle} y2={middle - reach} />
        <circle cx={middle} cy={middle - reach} r={reach === DIAL.inner ? 14 : 16} />
        {#if !marks.some((m) => m.value === value)}
          <circle class="glim-time-dial-dot" cx={middle} cy={middle - reach} r={2} />
        {/if}
      </g>
    {/if}
    <circle class="glim-time-dial-hub" cx={middle} cy={middle} r={3} />
    {#key face}
      <g class="glim-time-dial-marks">
        {#each marks as m (m.value)}
          <g class="glim-time-dial-mark" data-value={m.value} data-inner={m.inner ? "" : undefined} data-chosen={m.value === value ? "" : undefined}>
            <text x={m.x} y={m.y}>{m.text}</text>
          </g>
        {/each}
      </g>
    {/key}
  </svg>
</div>
