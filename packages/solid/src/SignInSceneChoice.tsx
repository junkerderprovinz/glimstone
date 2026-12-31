import { createSignal, For, mergeProps, onCleanup, onMount } from "solid-js";
import { SIGN_IN_SCENE_TEXT, SIGN_IN_SCENES, paintSceneTiles, selectRootClass, selectTriggerClass, signInScene, signInSceneBeside, signInSceneStep, type SignInMark, type SignInScene, type SignInSceneText } from "@glimstone/core";
import { IconBack, IconExpand, IconForward } from "./glyphs.tsx";
import { IconButton } from "./IconButton.tsx";
import { Popover } from "./Popover.tsx";

export type { SignInSceneText } from "@glimstone/core";

// Lets somebody pick the sign-in screen ("The sign-in screens" in the design
// language): a dropdown field that opens on the picture of the chosen one, made
// of the app's own logo, with an arrow to either side. It stands in a FieldRow
// named by its words.

export interface SignInSceneChoiceProps {
  value?: SignInScene;
  onChange: (next: SignInScene) => void;
  /** The mark the app hands to its SignInCard. */
  mark: SignInMark;
  text?: SignInSceneText;
  class?: string;
}

export function SignInSceneChoice(props: SignInSceneChoiceProps) {
  const merged = mergeProps({ text: SIGN_IN_SCENE_TEXT }, props);
  const chosen = () => signInScene(merged.value);
  const [field, setField] = createSignal<HTMLButtonElement | null>(null);
  const [open, setOpen] = createSignal(false);
  // The browser closes the picture on the press, before the click that must not open it again.
  let wasOpen = false;
  return (
    <div data-glim="SignInSceneChoice" class={[selectRootClass("steady"), merged.class].filter(Boolean).join(" ")}>
      <div>
        <button
          ref={setField}
          type="button"
          class={selectTriggerClass("field", false)}
          aria-haspopup="dialog"
          aria-expanded={open()}
          aria-label={`${merged.text.label}: ${merged.text[chosen()]}`}
          onPointerDown={() => (wasOpen = open())}
          onClick={() => {
            setOpen(!open() && !wasOpen);
            wasOpen = false;
          }}
        >
          <span class="glim-select-value">
            <For each={SIGN_IN_SCENES}>{(scene) => <span class={scene === chosen() ? undefined : "glim-select-ghost"}>{merged.text[scene]}</span>}</For>
          </span>
          <span class="glim-select-indicator" data-state={open() ? "open" : "closed"}>
            <IconExpand />
          </span>
        </button>
      </div>
      <Popover open={open()} anchor={field()} label={merged.text.label} onClose={() => setOpen(false)}>
        <ScenePicture chosen={chosen()} onPick={merged.onChange} mark={merged.mark} text={merged.text} />
      </Popover>
    </div>
  );
}

function ScenePicture(props: { chosen: SignInScene; onPick: (next: SignInScene) => void; mark: SignInMark; text: SignInSceneText }) {
  let box!: HTMLDivElement;
  onMount(() => onCleanup(paintSceneTiles(box, props.mark)));
  const before = () => signInSceneBeside(props.chosen, -1);
  const after = () => signInSceneBeside(props.chosen, 1);
  return (
    <div
      class="glim-scene-pick"
      onKeyDown={(e) => {
        const next = signInSceneStep(e.key, props.chosen, e.currentTarget);
        if (!next) return;
        e.preventDefault();
        props.onPick(next);
      }}
    >
      <div ref={box} class="glim-scene-picture">
        <For each={SIGN_IN_SCENES}>{(scene) => <canvas data-scene={scene} data-shown={scene === props.chosen ? "" : undefined} aria-hidden="true" />}</For>
      </div>
      <div class="glim-scene-foot">
        <IconButton tip={props.text[before()]} glyph={<IconBack />} onClick={() => props.onPick(before())} />
        <span class="glim-scene-name">
          <span aria-live="polite">{props.text[props.chosen]}</span>
          <span class="glim-scene-marks" aria-hidden="true">
            <For each={SIGN_IN_SCENES}>{(scene) => <span data-shown={scene === props.chosen ? "" : undefined} />}</For>
          </span>
        </span>
        <IconButton tip={props.text[after()]} glyph={<IconForward />} onClick={() => props.onPick(after())} />
      </div>
    </div>
  );
}
