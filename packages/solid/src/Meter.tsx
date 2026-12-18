import { mergeProps, Show } from "solid-js";
import { meterFigure, meterShowsValue, meterView, SPACE_METER_TEXT, spaceMeterBar, spaceMeterView, type MeterSize, type MeterSpace, type SpaceMeterText } from "@glimstone/core";
import { useTipBubble } from "./useTipBubble.tsx";

export type { MeterSize, MeterSpace, SpaceMeterText } from "@glimstone/core";

// A level that stands, such as how full a disk is. meterView() in the core
// decides when it turns red and how it runs without a value. Given `space`, it
// is the space meter: an 8px bar with what is used and what is free under it.

export interface MeterProps {
  /** From 0 to 1. Without it the meter shows stripes while the level is still being read. */
  value?: number | null;
  /** The accessible name, such as the disk's. */
  label: string;
  /** `small` sits beside a row's name, `medium` is as wide as its column. */
  size?: MeterSize;
  /** From here on the fill is the fault colour. */
  threshold?: number;
  /** From here up to `threshold` the fill is the warning colour. Three quarters for a space meter. */
  warnAt?: number;
  /** The bytes a disk or a storage holds, which makes this a space meter. */
  space?: MeterSpace;
  /** The words of a space meter's two lines, from `componentText(lang).spaceMeter`. */
  text?: SpaceMeterText;
  /** Slim and grey, for a footer line or a dense list. Inside a button it takes the accent when the button is reached. */
  quiet?: boolean;
  /** The level in words, such as "120 GB free of 4 TB": read out, and shown in the bubble. */
  valueText?: string;
  /** The figure beside the track, such as "1.4 / 2 TB". The percentage when left out. */
  figure?: string;
  /** Shows the figure beside the track. On by default for `medium`, off for `small` and `quiet`. */
  showValue?: boolean;
  class?: string;
}

export function Meter(props: MeterProps) {
  const merged = mergeProps({ size: "medium", threshold: 0.9, text: SPACE_METER_TEXT } as const, props);
  const view = () => meterView(merged.value, { size: merged.size, threshold: merged.threshold, warnAt: merged.warnAt, quiet: merged.quiet });
  const tip = useTipBubble(() => merged.valueText);
  const busy = () => view().percent === null;
  const meter = (
  <span
      data-glim="Meter"
      ref={tip.ref}
      {...tip.handlers}
      role={busy() ? "progressbar" : "meter"}
      aria-label={merged.label}
      aria-valuemin={busy() ? undefined : 0}
      aria-valuemax={busy() ? undefined : 100}
      aria-valuenow={view().percent ?? undefined}
      aria-valuetext={merged.valueText}
      aria-busy={busy() || undefined}
      class={merged.class ? `${view().className} ${merged.class}` : view().className}
    >
      <span class="glim-meter-fill" style={view().width ? { width: view().width! } : undefined} />
    </span>
  );
  // The figure repeats what the meter already says, so a screen reader hears it once.
  return (
    <Show when={!merged.space} fallback={<SpaceMeter {...merged} space={merged.space!} />}>
      <Show
        when={meterShowsValue(merged.size, merged.quiet, merged.showValue)}
        fallback={
          <>
            {meter}
            {tip.bubble}
          </>
        }
      >
        <span class={`glim-meter-row glim-meter-row--${merged.size}`}>
          {meter}
          <span class="glim-meter-value glim-num" aria-hidden="true">
            {meterFigure(view().percent, merged.figure)}
          </span>
          {tip.bubble}
        </span>
      </Show>
    </Show>
  );
}

// The fill sloshes at its end like every fill level, as lively as the motion
// setting allows. The two lines repeat what the meter says, so a screen reader
// hears them once.
function SpaceMeter(props: MeterProps & { space: MeterSpace; threshold: number; text: SpaceMeterText }) {
  const view = () => spaceMeterView(props.space, props.text);
  return (
    <Show when={view()}>
      {(v) => {
        const bar = () => spaceMeterBar(v().value, { threshold: props.threshold, warnAt: props.warnAt });
        return (
          <span class={props.class ? `glim-meter-space ${props.class}` : "glim-meter-space"}>
            <span data-glim="Meter" role="meter" aria-label={props.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={bar().percent ?? undefined} aria-valuetext={props.valueText ?? `${v().used}, ${v().free}`} class={bar().className}>
              <span class="glim-meter-fill glim-slosh-edge" style={{ width: bar().width! }}>
                <span class="glim-slosh-pop-bar" />
                <span class="glim-slosh-pop-bar" />
              </span>
            </span>
            <span class="glim-meter-space-legend glim-num" aria-hidden="true">
              <span>{v().used}</span>
              <span>{v().free}</span>
            </span>
          </span>
        );
      }}
    </Show>
  );
}
