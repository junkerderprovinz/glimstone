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
  className?: string;
}

export function Meter({ value, label, size = "medium", threshold = 0.9, warnAt, space, text = SPACE_METER_TEXT, quiet, valueText, figure, showValue, className }: MeterProps) {
  const view = meterView(value, { size, threshold, warnAt, quiet });
  const tip = useTipBubble(valueText);
  if (space) return <SpaceMeter space={space} text={text} label={label} threshold={threshold} warnAt={warnAt} valueText={valueText} className={className} />;
  const busy = view.percent === null;
  const meter = (
    <span
      data-glim="Meter"
      ref={tip.ref}
      {...tip.handlers}
      role={busy ? "progressbar" : "meter"}
      aria-label={label}
      aria-valuemin={busy ? undefined : 0}
      aria-valuemax={busy ? undefined : 100}
      aria-valuenow={view.percent ?? undefined}
      aria-valuetext={valueText}
      aria-busy={busy || undefined}
      className={className ? `${view.className} ${className}` : view.className}
    >
      <span className="glim-meter-fill" style={view.width ? { width: view.width } : undefined} />
    </span>
  );
  if (!meterShowsValue(size, quiet, showValue)) {
    return (
      <>
        {meter}
        {tip.bubble}
      </>
    );
  }
  // The figure repeats what the meter already says, so a screen reader hears it once.
  return (
    <span className={`glim-meter-row glim-meter-row--${size}`}>
      {meter}
      <span className="glim-meter-value glim-num" aria-hidden="true">
        {meterFigure(view.percent, figure)}
      </span>
      {tip.bubble}
    </span>
  );
}

// The fill sloshes at its end like every fill level, as lively as the motion
// setting allows. The two lines repeat what the meter says, so a screen reader
// hears them once.
function SpaceMeter({ space, text, label, threshold, warnAt, valueText, className }: { space: MeterSpace; text: SpaceMeterText; label: string; threshold: number; warnAt?: number; valueText?: string; className?: string }) {
  const view = spaceMeterView(space, text);
  if (!view) return null;
  const bar = spaceMeterBar(view.value, { threshold, warnAt });
  return (
    <span className={className ? `glim-meter-space ${className}` : "glim-meter-space"}>
      <span data-glim="Meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={bar.percent ?? undefined} aria-valuetext={valueText ?? `${view.used}, ${view.free}`} className={bar.className}>
        <span className="glim-meter-fill glim-slosh-edge" style={{ width: bar.width ?? undefined }}>
          <span className="glim-slosh-pop-bar" />
          <span className="glim-slosh-pop-bar" />
        </span>
      </span>
      <span className="glim-meter-space-legend glim-num" aria-hidden="true">
        <span>{view.used}</span>
        <span>{view.free}</span>
      </span>
    </span>
  );
}
