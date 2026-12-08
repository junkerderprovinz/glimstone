import { useRef, useState, type KeyboardEvent } from "react";
import { HUE_CHOICES, HUE_CHOICE_TEXT, hueChoiceStep, hueName, hueOwn, huePlace, type HueChoiceText } from "@glimstone/core";
import { ColorPicker } from "./ColorPicker.tsx";

// The colour of an item somebody marks: no colour or one of the palette's
// eight as a row of discs that behaves as one radio group, or a colour mixed
// in the colour picker behind the last disc. The palette discs take the
// palette's own variables, so they follow the colour mode and a palette
// picked under Look.

export interface HueChoiceProps {
  /** A palette name such as "teal", a mixed `#rrggbb`, or none. */
  value?: string;
  onChange: (next: string | undefined) => void;
  /** Names the radio group, such as "Colour". */
  label: string;
  text?: HueChoiceText;
  className?: string;
}

// The colour the picker starts from when nothing was mixed yet.
const START = "#1d99f3";

export function HueChoice({ value, onChange, label, text = HUE_CHOICE_TEXT, className }: HueChoiceProps) {
  const row = useRef<HTMLDivElement>(null);
  const ownDisc = useRef<HTMLButtonElement>(null);
  const [mixing, setMixing] = useState(false);
  const mixed = hueOwn(value);
  const current = mixed ? undefined : huePlace(value) === undefined ? "" : value;

  function step(e: KeyboardEvent<HTMLButtonElement>, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, HUE_CHOICES.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(HUE_CHOICES[next] || undefined);
    row.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  // The picker opens on the colour in force, so mixing starts from what shows.
  function start(): string {
    const at = huePlace(value);
    if (mixed) return mixed;
    if (at === undefined || !ownDisc.current) return START;
    return hueOwn(getComputedStyle(ownDisc.current).getPropertyValue(`--rb-${at}`).trim()) ?? START;
  }

  return (
    <div data-glim="HueChoice" className={["glim-hue-choice", className].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={label} style={{ display: "contents" }}>
        {HUE_CHOICES.map((hue, at) => {
          const name = hueName(hue, text);
          return (
            <button
              key={hue || "none"}
              type="button"
              role="radio"
              aria-checked={hue === current}
              aria-label={name}
              title={name}
              tabIndex={hue === (current ?? "") ? 0 : -1}
              className={hue ? "glim-hue-disc" : "glim-hue-disc glim-hue-disc--none"}
              onClick={() => onChange(hue || undefined)}
              onKeyDown={(e) => step(e, at)}
            >
              <span style={hue ? { background: `var(--rb-${at - 1})` } : undefined} />
            </button>
          );
        })}
      </div>
      <button
        ref={ownDisc}
        type="button"
        aria-pressed={!!mixed}
        aria-label={mixed ? hueName(mixed, text) : text.own}
        title={mixed ? hueName(mixed, text) : text.ownHint}
        className="glim-hue-disc glim-hue-disc--own"
        onClick={() => setMixing(!mixing)}
      >
        <span style={mixed ? { background: mixed } : undefined} />
      </button>
      {mixing && <ColorPicker value={start()} anchor={ownDisc.current} text={text.picker} names={false} onApply={(hex) => onChange(hex)} onClose={() => setMixing(false)} />}
    </div>
  );
}
