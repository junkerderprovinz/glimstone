import { createSignal, mergeProps, Show } from "solid-js";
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
  class?: string;
}

export function ColorChoice(props: ColorChoiceProps) {
  const merged = mergeProps({ text: COLOR_CHOICE_TEXT }, props);
  let swatch!: HTMLButtonElement;
  const [mixing, setMixing] = createSignal(false);
  const name = useFieldName(() => merged.label);
  const shown = () => colorChoiceShown(merged.value, merged.defaultValue);

  return (
    <div data-glim="ColorChoice" class={["glim-hue-choice", merged.class].filter(Boolean).join(" ")}>
      <button
        ref={swatch}
        type="button"
        aria-label={name() ? `${name()}, ${shown().color}` : shown().color}
        aria-expanded={mixing()}
        title={merged.text.pick}
        class="glim-hue-disc glim-color-choice-swatch"
        onClick={() => setMixing(!mixing())}
      >
        <span style={{ background: shown().color }} />
      </button>
      <Show when={shown().changed}>
        <Button label={merged.text.reset} labelKey={null} glyph={<IconResetArrow />} onClick={() => merged.onChange(undefined)} />
      </Show>
      <Show when={mixing()}>
        <ColorPicker
          value={shown().color}
          anchor={swatch}
          text={merged.text.picker}
          names={false}
          onApply={(hex) => merged.onChange(colorChoiceTaken(hex, merged.defaultValue))}
          onClose={() => setMixing(false)}
        />
      </Show>
    </div>
  );
}
