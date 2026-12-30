import { createEffect, For, mergeProps, onCleanup } from "solid-js";
import { SIGN_IN_SCENE_TEXT, SIGN_IN_SCENES, hueChoiceStep, paintSceneTiles, signInScene, type SignInMark, type SignInScene, type SignInSceneText } from "@glimstone/core";

export type { SignInSceneText } from "@glimstone/core";

// The sign-in screens as tiles to pick from ("The sign-in screens" in the
// design language), each a small picture made of the app's own logo.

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
  let row!: HTMLDivElement;
  const checked = () => signInScene(merged.value);
  createEffect(() => onCleanup(paintSceneTiles(row, merged.mark)));

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, SIGN_IN_SCENES.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    merged.onChange(SIGN_IN_SCENES[next]!);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  return (
    <div ref={row} data-glim="SignInSceneChoice" role="radiogroup" aria-label={merged.text.label} class={["glim-scene-choice", merged.class].filter(Boolean).join(" ")}>
      <For each={SIGN_IN_SCENES}>
        {(scene, at) => (
          <button
            type="button"
            role="radio"
            aria-checked={scene === checked()}
            tabIndex={scene === checked() ? 0 : -1}
            class="glim-scene-tile"
            onClick={() => merged.onChange(scene)}
            onKeyDown={(e) => step(e, at())}
          >
            <canvas data-scene={scene} aria-hidden="true" />
            <span>{merged.text[scene]}</span>
          </button>
        )}
      </For>
    </div>
  );
}
