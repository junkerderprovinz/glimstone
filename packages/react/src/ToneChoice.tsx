import { useRef, useState, type KeyboardEvent } from "react";
import { DEFAULT_ACCENT, TONE_CHOICE_TEXT, hueChoiceStep, toneChecked, toneChoices, toneName, toneOwn, type ToneChoiceText } from "@glimstone/core";
import { ColorPicker } from "./ColorPicker.tsx";

// The ground tone row of an app's Look page: the accent as a ring first, which
// the stone follows until told otherwise, the eight presets, and a swatch of
// one's own after them that opens the colour picker.

export interface ToneChoiceProps {
  /** What applyTone() takes: a hex, or none to follow the accent. */
  value?: string;
  onChange: (next: string | undefined) => void;
  /** Names the radio group, such as "Ground tone". */
  label: string;
  text?: ToneChoiceText;
  className?: string;
}

export function ToneChoice({ value, onChange, label, text = TONE_CHOICE_TEXT, className }: ToneChoiceProps) {
  const row = useRef<HTMLDivElement>(null);
  const ownSwatch = useRef<HTMLButtonElement>(null);
  const [mixing, setMixing] = useState(false);
  const choices = toneChoices();
  const checked = toneChecked(value);
  const mixed = toneOwn(value);

  function step(e: KeyboardEvent<HTMLButtonElement>, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(choices[next] || undefined);
    row.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  return (
    <div data-glim="ToneChoice" className={["glim-hue-choice", className].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={label} style={{ display: "contents" }}>
        {choices.map((choice, at) => {
          const name = toneName(choice, text);
          return (
            <button
              key={choice || "accent"}
              type="button"
              role="radio"
              aria-checked={at === checked}
              aria-label={name}
              title={name}
              tabIndex={at === Math.max(checked, 0) ? 0 : -1}
              className={choice ? "glim-hue-disc" : "glim-hue-disc glim-tone-follow"}
              onClick={() => onChange(choice || undefined)}
              onKeyDown={(e) => step(e, at)}
            >
              <span style={choice ? { background: choice } : undefined} />
            </button>
          );
        })}
      </div>
      <button
        ref={ownSwatch}
        type="button"
        aria-pressed={!!mixed}
        aria-label={mixed ? toneName(mixed, text) : text.own}
        title={mixed ? toneName(mixed, text) : text.ownHint}
        className="glim-hue-disc glim-hue-disc--own"
        onClick={() => setMixing(!mixing)}
      >
        <span style={mixed ? { background: mixed } : undefined} />
      </button>
      {mixing && (
        <ColorPicker
          value={value || DEFAULT_ACCENT}
          anchor={ownSwatch.current}
          text={text.picker}
          names={false}
          onApply={(hex) => onChange(hex)}
          onClose={() => setMixing(false)}
        />
      )}
    </div>
  );
}
