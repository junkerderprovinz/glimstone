import { createSignal, For, mergeProps, Show } from "solid-js";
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
  class?: string;
}

export function ToneChoice(props: ToneChoiceProps) {
  const merged = mergeProps({ text: TONE_CHOICE_TEXT }, props);
  let row!: HTMLDivElement;
  let ownSwatch!: HTMLButtonElement;
  const [mixing, setMixing] = createSignal(false);
  const choices = toneChoices();
  const checked = () => toneChecked(merged.value);
  const mixed = () => toneOwn(merged.value);
  const ownName = () => {
    const hex = mixed();
    return hex ? toneName(hex, merged.text) : undefined;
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
    <div data-glim="ToneChoice" class={["glim-hue-choice", merged.class].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={merged.label} style={{ display: "contents" }}>
        <For each={choices}>
          {(choice, at) => {
            const name = () => toneName(choice, merged.text);
            return (
              <button
                type="button"
                role="radio"
                aria-checked={at() === checked()}
                aria-label={name()}
                title={name()}
                tabIndex={at() === Math.max(checked(), 0) ? 0 : -1}
                class={choice ? "glim-hue-disc" : "glim-hue-disc glim-tone-follow"}
                onClick={() => merged.onChange(choice || undefined)}
                onKeyDown={(e) => step(e, at())}
              >
                <span style={choice ? { background: choice } : undefined} />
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
          value={merged.value || DEFAULT_ACCENT}
          anchor={ownSwatch}
          text={merged.text.picker}
          names={false}
          onApply={(hex) => merged.onChange(hex)}
          onClose={() => setMixing(false)}
        />
      </Show>
    </div>
  );
}
