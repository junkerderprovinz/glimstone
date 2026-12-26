import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  LINE_COLOR_CHOICE_TEXT,
  colorChoiceTaken,
  hueChoiceStep,
  lineColorChecked,
  lineColorChoices,
  lineColorName,
  lineColorOwn,
  type LineColorChoiceText,
} from "@glimstone/core";
import { ColorPicker } from "./ColorPicker.tsx";

// The colour row of one line of a graph, laid out as the accent row is: the
// line's default as a ring first, the eight presets, and a swatch of one's own
// after them that opens the colour picker.

export interface LineColorChoiceProps {
  /** The colour as `#rrggbb`, or none while the default stands. */
  value?: string;
  /** The app's own colour for the line, as `#rrggbb`. */
  defaultValue: string;
  /** Called with the colour taken, or nothing when it is the default again. */
  onChange: (next: string | undefined) => void;
  /** Names the radio group, such as "Download line". */
  label: string;
  text?: LineColorChoiceText;
  className?: string;
}

export function LineColorChoice({ value, defaultValue, onChange, label, text = LINE_COLOR_CHOICE_TEXT, className }: LineColorChoiceProps) {
  const row = useRef<HTMLDivElement>(null);
  const ownSwatch = useRef<HTMLButtonElement>(null);
  const [mixing, setMixing] = useState(false);
  const choices = lineColorChoices();
  const checked = lineColorChecked(value);
  const mixed = lineColorOwn(value);

  function step(e: KeyboardEvent<HTMLButtonElement>, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(choices[next] || undefined);
    row.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  return (
    <div data-glim="LineColorChoice" className={["glim-hue-choice", className].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={label} style={{ display: "contents" }}>
        {choices.map((choice, at) => {
          const name = lineColorName(choice, text);
          return (
            <button
              key={choice || "default"}
              type="button"
              role="radio"
              aria-checked={at === checked}
              aria-label={name}
              title={name}
              tabIndex={at === Math.max(checked, 0) ? 0 : -1}
              className={choice ? "glim-hue-disc" : "glim-hue-disc glim-line-color-default"}
              onClick={() => onChange(choice || undefined)}
              onKeyDown={(e) => step(e, at)}
            >
              <span style={choice ? { background: choice } : ({ "--line-default": defaultValue } as CSSProperties)} />
            </button>
          );
        })}
      </div>
      <button
        ref={ownSwatch}
        type="button"
        aria-pressed={!!mixed}
        aria-label={mixed ? lineColorName(mixed, text) : text.own}
        title={mixed ? lineColorName(mixed, text) : text.ownHint}
        className="glim-hue-disc glim-hue-disc--own"
        onClick={() => setMixing(!mixing)}
      >
        <span style={mixed ? { background: mixed } : undefined} />
      </button>
      {mixing && (
        <ColorPicker
          value={value || defaultValue}
          anchor={ownSwatch.current}
          text={text.picker}
          names={false}
          onApply={(hex) => onChange(colorChoiceTaken(hex, defaultValue))}
          onClose={() => setMixing(false)}
        />
      )}
    </div>
  );
}
