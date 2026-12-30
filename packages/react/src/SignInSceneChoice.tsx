import { useEffect, useRef, type KeyboardEvent } from "react";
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
  className?: string;
}

export function SignInSceneChoice({ value, onChange, mark, text = SIGN_IN_SCENE_TEXT, className }: SignInSceneChoiceProps) {
  const row = useRef<HTMLDivElement>(null);
  const checked = signInScene(value);
  useEffect(() => paintSceneTiles(row.current!, mark), [mark.svg]);

  function step(e: KeyboardEvent<HTMLButtonElement>, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, SIGN_IN_SCENES.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(SIGN_IN_SCENES[next]!);
    row.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }

  return (
    <div ref={row} data-glim="SignInSceneChoice" role="radiogroup" aria-label={text.label} className={["glim-scene-choice", className].filter(Boolean).join(" ")}>
      {SIGN_IN_SCENES.map((scene, at) => (
        <button
          key={scene}
          type="button"
          role="radio"
          aria-checked={scene === checked}
          tabIndex={scene === checked ? 0 : -1}
          className="glim-scene-tile"
          onClick={() => onChange(scene)}
          onKeyDown={(e) => step(e, at)}
        >
          <canvas data-scene={scene} aria-hidden="true" />
          <span>{text[scene]}</span>
        </button>
      ))}
    </div>
  );
}
