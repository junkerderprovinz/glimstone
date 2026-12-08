import { createSignal, For, mergeProps, onCleanup, Show } from "solid-js";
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
  class?: string;
}

export function AccentChoice(props: AccentChoiceProps) {
  const merged = mergeProps({ text: ACCENT_CHOICE_TEXT }, props);
  const [system, setSystem] = createSignal(systemAccent());
  onCleanup(subscribeSystemAccent(() => setSystem(systemAccent())));
  let row!: HTMLDivElement;
  let ownSwatch!: HTMLButtonElement;
  const [mixing, setMixing] = createSignal(false);
  const choices = () => accentChoices(system());
  const checked = () => accentChecked(merged.value, system());
  const mixed = () => accentOwn(merged.value);
  const ownName = () => {
    const hex = mixed();
    return hex ? accentName(hex, merged.text) : undefined;
  };

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, choices().length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    merged.onChange(choices()[next]!);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  return (
    <div data-glim="AccentChoice" class={["glim-hue-choice", merged.class].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={merged.label} style={{ display: "contents" }}>
        <For each={choices()}>
          {(choice, at) => {
            const name = () => accentName(choice, merged.text);
            const wand = choice === SYSTEM_ACCENT;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={at() === checked()}
                aria-label={name()}
                title={name()}
                tabIndex={at() === Math.max(checked(), 0) ? 0 : -1}
                class={wand ? "glim-hue-disc glim-accent-system" : "glim-hue-disc"}
                onClick={() => merged.onChange(choice)}
                onKeyDown={(e) => step(e, at())}
              >
                <Show when={wand} fallback={<span style={{ background: choice }} />}>
                  <span style={{ background: system(), color: contrastOn(system()!) }}>
                    <MarkSvg mark={MARKS.accentSystem} />
                  </span>
                </Show>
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
          value={resolveAccent(merged.value, system()) ?? DEFAULT_ACCENT}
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
