import { useEffect, useRef, useState } from "react";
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
  className?: string;
}

export function SignInSceneChoice({ value, onChange, mark, text = SIGN_IN_SCENE_TEXT, className }: SignInSceneChoiceProps) {
  const chosen = signInScene(value);
  const [field, setField] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  // The browser closes the picture on the press, before the click that must not open it again.
  const wasOpen = useRef(false);
  return (
    <div data-glim="SignInSceneChoice" className={[selectRootClass("steady"), className].filter(Boolean).join(" ")}>
      <div>
        <button
          ref={setField}
          type="button"
          className={selectTriggerClass("field", false)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${text.label}: ${text[chosen]}`}
          onPointerDown={() => (wasOpen.current = open)}
          onClick={() => {
            setOpen(!open && !wasOpen.current);
            wasOpen.current = false;
          }}
        >
          <span className="glim-select-value">
            {SIGN_IN_SCENES.map((scene) => (
              <span key={scene} className={scene === chosen ? undefined : "glim-select-ghost"}>
                {text[scene]}
              </span>
            ))}
          </span>
          <span className="glim-select-indicator" data-state={open ? "open" : "closed"}>
            <IconExpand />
          </span>
        </button>
      </div>
      <Popover open={open} anchor={field} label={text.label} onClose={() => setOpen(false)}>
        <ScenePicture chosen={chosen} onPick={onChange} mark={mark} text={text} />
      </Popover>
    </div>
  );
}

function ScenePicture({ chosen, onPick, mark, text }: { chosen: SignInScene; onPick: (next: SignInScene) => void; mark: SignInMark; text: SignInSceneText }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => paintSceneTiles(box.current!, mark), [mark.svg]); // eslint-disable-line react-hooks/exhaustive-deps
  const [before, after] = [signInSceneBeside(chosen, -1), signInSceneBeside(chosen, 1)];
  return (
    <div
      className="glim-scene-pick"
      onKeyDown={(e) => {
        const next = signInSceneStep(e.key, chosen, e.currentTarget);
        if (!next) return;
        e.preventDefault();
        onPick(next);
      }}
    >
      <div ref={box} className="glim-scene-picture">
        {SIGN_IN_SCENES.map((scene) => (
          <canvas key={scene} data-scene={scene} data-shown={scene === chosen || undefined} aria-hidden="true" />
        ))}
      </div>
      <div className="glim-scene-foot">
        <IconButton tip={text[before]} glyph={<IconBack />} onClick={() => onPick(before)} />
        <span className="glim-scene-name">
          <span aria-live="polite">{text[chosen]}</span>
          <span className="glim-scene-marks" aria-hidden="true">
            {SIGN_IN_SCENES.map((scene) => (
              <span key={scene} data-shown={scene === chosen || undefined} />
            ))}
          </span>
        </span>
        <IconButton tip={text[after]} glyph={<IconForward />} onClick={() => onPick(after)} />
      </div>
    </div>
  );
}
