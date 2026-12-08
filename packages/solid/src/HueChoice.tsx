import { createSignal, For, mergeProps, Show } from "solid-js";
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
  class?: string;
}

// The colour the picker starts from when nothing was mixed yet.
const START = "#1d99f3";

export function HueChoice(props: HueChoiceProps) {
  const merged = mergeProps({ text: HUE_CHOICE_TEXT }, props);
  let row!: HTMLDivElement;
  let ownDisc!: HTMLButtonElement;
  const [mixing, setMixing] = createSignal(false);
  const mixed = () => hueOwn(merged.value);
  const ownName = () => {
    const hex = mixed();
    return hex ? hueName(hex, merged.text) : undefined;
  };
  const current = () => (mixed() ? undefined : huePlace(merged.value) === undefined ? "" : merged.value);

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, HUE_CHOICES.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    merged.onChange(HUE_CHOICES[next] || undefined);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  // The picker opens on the colour in force, so mixing starts from what shows.
  function start(): string {
    const hex = mixed();
    if (hex) return hex;
    const at = huePlace(merged.value);
    if (at === undefined) return START;
    return hueOwn(getComputedStyle(ownDisc).getPropertyValue(`--rb-${at}`).trim()) ?? START;
  }

  return (
    <div data-glim="HueChoice" class={["glim-hue-choice", merged.class].filter(Boolean).join(" ")}>
      <div ref={row} role="radiogroup" aria-label={merged.label} style={{ display: "contents" }}>
        <For each={HUE_CHOICES}>
          {(hue, at) => {
            const name = () => hueName(hue, merged.text);
            return (
              <button
                type="button"
                role="radio"
                aria-checked={hue === current()}
                aria-label={name()}
                title={name()}
                tabIndex={hue === (current() ?? "") ? 0 : -1}
                class={hue ? "glim-hue-disc" : "glim-hue-disc glim-hue-disc--none"}
                onClick={() => merged.onChange(hue || undefined)}
                onKeyDown={(e) => step(e, at())}
              >
                <span style={hue ? { background: `var(--rb-${at() - 1})` } : undefined} />
              </button>
            );
          }}
        </For>
      </div>
      <button
        ref={ownDisc}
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
        <ColorPicker value={start()} anchor={ownDisc} text={merged.text.picker} names={false} onApply={(hex) => merged.onChange(hex)} onClose={() => setMixing(false)} />
      </Show>
    </div>
  );
}
