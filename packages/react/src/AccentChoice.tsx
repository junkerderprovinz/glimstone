import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import {
  ACCENT_CHOICE_TEXT,
  DEFAULT_ACCENT,
  MARKS,
  SYSTEM_ACCENT,
  accentChecked,
  accentChoices,
  accentName,
  accentOwn,
  contrastOn,
  hueChoiceStep,
  resolveAccent,
  subscribeSystemAccent,
  systemAccent,
  type AccentChoiceText,
} from "@glimstone/core";
import { ColorPicker } from "./ColorPicker.tsx";
import { MarkSvg } from "./glyphs.tsx";

// The accent row of an app's Look page: the device's own colour behind the
// wand where it gives one, the eight presets as fixed examples, and a swatch
// of one's own after them that opens the colour picker. The device's colour
// comes from setSystemAccent(), so the wand shows wherever the app feeds it.

export interface AccentChoiceProps {
  /** What applyAccent() takes: a hex, "system", or none for the default. */
  value?: string;
  onChange: (next: string) => void;
  /** Names the radio group, such as "Accent". */
  label: string;
  text?: AccentChoiceText;
  className?: string;
}

export function AccentChoice({ value, onChange, label, text = ACCENT_CHOICE_TEXT, className }: AccentChoiceProps) {
  const system = useSyncExternalStore(subscribeSystemAccent, systemAccent);
  const row = useRef<HTMLDivElement>(null);
  const ownSwatch = useRef<HTMLButtonElement>(null);
  const [mixing, setMixing] = useState(false);
  const choices = accentChoices(system);
  const checked = accentChecked(value, system);
  const mixed = accentOwn(value);

  function step(e: KeyboardEvent<HTMLButtonElement>, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(choices[next]!);
    row.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  return (
    <div data-glim="AccentChoice" className={["glim-hue-choice", className].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={label} style={{ display: "contents" }}>
        {choices.map((choice, at) => {
          const name = accentName(choice, text);
          const wand = choice === SYSTEM_ACCENT;
          return (
            <button
              key={choice}
              type="button"
              role="radio"
              aria-checked={at === checked}
              aria-label={name}
              title={name}
              tabIndex={at === Math.max(checked, 0) ? 0 : -1}
              className={wand ? "glim-hue-disc glim-accent-system" : "glim-hue-disc"}
              onClick={() => onChange(choice)}
              onKeyDown={(e) => step(e, at)}
            >
              {wand ? (
                <span style={{ background: system, color: contrastOn(system!) }}>
                  <MarkSvg mark={MARKS.accentSystem} />
                </span>
              ) : (
                <span style={{ background: choice }} />
              )}
            </button>
          );
        })}
      </div>
      <button
        ref={ownSwatch}
        type="button"
        aria-pressed={!!mixed}
        aria-label={mixed ? accentName(mixed, text) : text.own}
        title={mixed ? accentName(mixed, text) : text.ownHint}
        className="glim-hue-disc glim-hue-disc--own"
        onClick={() => setMixing(!mixing)}
      >
        <span style={mixed ? { background: mixed } : undefined} />
      </button>
      {mixing && (
        <ColorPicker
          value={resolveAccent(value, system) ?? DEFAULT_ACCENT}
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
