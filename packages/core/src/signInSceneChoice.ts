// The picker of the sign-in screens without a framework: its words, its order
// and its small pictures.

import { hueChoiceStep } from "./hueChoice.ts";
import { SIGN_IN_SCENES, sketchSignIn, signInScene, type SignInMark, type SignInScene } from "./signInScene.ts";

/** The picker's words, translated by the app or taken from `componentText(lang).signInScene`. */
export interface SignInSceneText {
  /** Names the field and the open picture, such as "Sign-in screen". */
  label: string;
  plain: string;
  paper: string;
  grains: string;
  glass: string;
}

export const SIGN_IN_SCENE_TEXT: SignInSceneText = {
  label: "Sign-in screen",
  plain: "Plain",
  paper: "Paper cut",
  grains: "Particles",
  glass: "Stained glass",
};

/** The screen `by` places on from `scene`, round the row of them. */
export function signInSceneBeside(scene: SignInScene, by: 1 | -1): SignInScene {
  const count = SIGN_IN_SCENES.length;
  return SIGN_IN_SCENES[(SIGN_IN_SCENES.indexOf(scene) + by + count) % count]!;
}

/** The screen an arrow key picks from `scene`; left and right follow the reading direction of `box`. */
export function signInSceneStep(key: string, scene: SignInScene, box: Element): SignInScene | undefined {
  const rtl = getComputedStyle(box).direction === "rtl";
  const next = hueChoiceStep(key, SIGN_IN_SCENES.indexOf(scene), SIGN_IN_SCENES.length, rtl);
  return next === undefined ? undefined : SIGN_IN_SCENES[next];
}

/**
 * Paints the pictures of a picker, each a `<canvas data-scene>`, and
 * again whenever the theme, the ground tone or the accent changes. Returns the
 * function that stops it.
 */
export function paintSceneTiles(box: HTMLElement, mark: SignInMark): () => void {
  let frame = 0;
  const paint = () => {
    frame = 0;
    for (const canvas of box.querySelectorAll("canvas")) void sketchSignIn(canvas, signInScene(canvas.dataset.scene), mark);
  };
  const soon = () => {
    frame ||= requestAnimationFrame(paint);
  };
  const styled = new MutationObserver(soon);
  styled.observe(document.documentElement, { attributes: true });
  const dark = matchMedia("(prefers-color-scheme: dark)");
  dark.addEventListener("change", soon);
  soon();
  return () => {
    cancelAnimationFrame(frame);
    styled.disconnect();
    dark.removeEventListener("change", soon);
  };
}
