// The picker of the sign-in screens without a framework: its words, and the
// small pictures in its tiles.

import { sketchSignIn, signInScene, type SignInMark, type SignInScene } from "./signInScene.ts";

/** The picker's words, translated by the app or taken from `componentText(lang).signInScene`. */
export interface SignInSceneText {
  /** Names the group, such as "Sign-in screen". */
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

/**
 * Paints the pictures in a picker's tiles, each a `<canvas data-scene>`, and
 * again whenever the theme, the ground tone or the accent changes. Returns the
 * function that stops it.
 */
export function paintSceneTiles(row: HTMLElement, mark: SignInMark): () => void {
  let frame = 0;
  const paint = () => {
    frame = 0;
    for (const canvas of row.querySelectorAll("canvas")) void sketchSignIn(canvas, signInScene(canvas.dataset.scene), mark);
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
