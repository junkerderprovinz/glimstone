import { useRef, useState } from "react";
import { COLOR_CHOICE_TEXT, colorChoiceShown, colorChoiceTaken, type ColorChoiceText } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { ColorPicker } from "./ColorPicker.tsx";
import { useFieldName } from "./fieldName.ts";
import { IconResetArrow } from "./glyphs.tsx";

// A colour an app lets somebody change from its own default, such as a line
// of a graph: one swatch that opens the colour picker, and Reset colour beside
// it while another colour is in force. It goes in a FieldRow.

export interface ColorChoiceProps {
  /** The colour as `#rrggbb`, or none while the default stands. */
  value?: string;
  /** The app's own colour for it, as `#rrggbb`. */
  defaultValue: string;
  /** Called with the colour taken, or nothing when it is the default again. */
  onChange: (next: string | undefined) => void;
  /** Names the swatch, such as "Download line"; inside a FieldRow it takes the row's label. */
  label?: string;
  text?: ColorChoiceText;
  className?: string;
}

export function ColorChoice({ value, defaultValue, onChange, label, text = COLOR_CHOICE_TEXT, className }: ColorChoiceProps) {
  const swatch = useRef<HTMLButtonElement>(null);
  const [mixing, setMixing] = useState(false);
  const name = useFieldName(label);
  const { color, changed } = colorChoiceShown(value, defaultValue);

  return (
    <div data-glim="ColorChoice" className={["glim-hue-choice", className].filter(Boolean).join(" ")}>
      <button
        ref={swatch}
        type="button"
        aria-label={name ? `${name}, ${color}` : color}
        aria-expanded={mixing}
        title={text.pick}
        className="glim-hue-disc glim-color-choice-swatch"
        onClick={() => setMixing(!mixing)}
      >
        <span style={{ background: color }} />
      </button>
      {changed && <Button label={text.reset} labelKey={null} glyph={<IconResetArrow />} onClick={() => onChange(undefined)} />}
      {mixing && (
        <ColorPicker
          value={color}
          anchor={swatch.current}
          text={text.picker}
          names={false}
          onApply={(hex) => onChange(colorChoiceTaken(hex, defaultValue))}
          onClose={() => setMixing(false)}
        />
      )}
    </div>
  );
}
