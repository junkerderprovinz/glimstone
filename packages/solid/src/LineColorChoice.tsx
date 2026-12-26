import { createSignal, For, mergeProps, Show } from "solid-js";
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
  class?: string;
}

export function LineColorChoice(props: LineColorChoiceProps) {
  const merged = mergeProps({ text: LINE_COLOR_CHOICE_TEXT }, props);
  let row!: HTMLDivElement;
  let ownSwatch!: HTMLButtonElement;
  const [mixing, setMixing] = createSignal(false);
  const choices = lineColorChoices();
  const checked = () => lineColorChecked(merged.value);
  const mixed = () => lineColorOwn(merged.value);
  const ownName = () => {
    const hex = mixed();
    return hex ? lineColorName(hex, merged.text) : undefined;
  };

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    merged.onChange(choices[next] || undefined);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  return (
    <div data-glim="LineColorChoice" class={["glim-hue-choice", merged.class].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={merged.label} style={{ display: "contents" }}>
        <For each={choices}>
          {(choice, at) => {
            const name = () => lineColorName(choice, merged.text);
            return (
              <button
                type="button"
                role="radio"
                aria-checked={at() === checked()}
                aria-label={name()}
                title={name()}
                tabIndex={at() === Math.max(checked(), 0) ? 0 : -1}
                class={choice ? "glim-hue-disc" : "glim-hue-disc glim-line-color-default"}
                onClick={() => merged.onChange(choice || undefined)}
                onKeyDown={(e) => step(e, at())}
              >
                <span style={choice ? { background: choice } : { "--line-default": merged.defaultValue }} />
              </button>
            );
          }}
        </For>
      </div>
      <button
        ref={ownSwatch}
        type="button"
        aria-pressed={!!mixed()}
        aria-label={ownName() ?? merged.text.own}
        title={ownName() ?? merged.text.ownHint}
        class="glim-hue-disc glim-hue-disc--own"
        onClick={() => setMixing(!mixing())}
      >
        <span style={mixed() ? { background: mixed() } : undefined} />
      </button>
      <Show when={mixing()}>
        <ColorPicker
          value={merged.value || merged.defaultValue}
          anchor={ownSwatch}
          text={merged.text.picker}
          names={false}
          onApply={(hex) => merged.onChange(colorChoiceTaken(hex, merged.defaultValue))}
          onClose={() => setMixing(false)}
        />
      </Show>
    </div>
  );
}
