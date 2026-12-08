import { useSyncExternalStore } from "react";
import {
  applyAccent,
  applyDensity,
  applyLayout,
  applyMotion,
  applyOled,
  applyRainbow,
  applyShape,
  applyTone,
  applyToneStrength,
  DEFAULT_ACCENT,
  DEFAULT_DENSITY,
  DEFAULT_LAYOUT,
  DEFAULT_MOTION,
  DEFAULT_SHAPE,
  DEFAULT_TONE_STRENGTH,
  RAINBOW,
  CONTROL_AXES,
  DEFAULT_LABEL_MODE,
  labelModeChanged,
  setLabelMode,
  setSystemAccent,
  watchBrowserAccent,
  type Density,
  type Layout,
  type LabelMode,
  type Motion,
  type Shape,
  type ToneStrength,
} from "@glimstone/core";

export type Theme = "system" | "dark" | "light";
export type Rainbow = "off" | "on" | "reactive";
export type Contrast = "system" | "more";

export interface Look {
  theme: Theme;
  oled: boolean;
  shape: Shape;
  accent: string;
  /** The ground tone as applyTone() takes it, empty to follow the accent. */
  tone: string;
  toneStrength: ToneStrength;
  rainbow: Rainbow;
  /** Offsets the palette by `seed`, so the colours do not always start at the same one. */
  rotate: boolean;
  seed: number;
  /** The eight rainbow colours, by position. */
  palette: string[];
  motion: Motion;
  density: Density;
  layout: Layout;
  contrast: Contrast;
  labels: LabelMode;
}

const KEY = "gs-docs-look";
const DEFAULT: Look = {
  theme: "system",
  oled: false,
  shape: DEFAULT_SHAPE,
  accent: DEFAULT_ACCENT,
  tone: "",
  toneStrength: DEFAULT_TONE_STRENGTH,
  rainbow: "off",
  rotate: false,
  seed: 0,
  palette: RAINBOW,
  motion: DEFAULT_MOTION,
  density: DEFAULT_DENSITY,
  layout: DEFAULT_LAYOUT,
  contrast: "system",
  labels: DEFAULT_LABEL_MODE,
};

let look: Look = (() => {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return DEFAULT;
  }
})();
const listeners = new Set<() => void>();

function apply(l: Look) {
  const root = document.documentElement;
  if (l.theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", l.theme);
  if (l.contrast === "more") root.setAttribute("data-contrast", "more");
  else root.removeAttribute("data-contrast");
  applyOled(l.oled);
  applyShape(l.shape);
  applyAccent(l.accent);
  applyTone(l.tone || undefined);
  applyToneStrength(l.toneStrength);
  applyMotion(l.motion);
  applyDensity(l.density);
  applyLayout(l.layout);
  applyRainbow({ on: l.rainbow !== "off", reactive: l.rainbow === "reactive", rotate: l.rotate, seed: l.seed, palette: l.palette });
  for (const axis of CONTROL_AXES) setLabelMode(axis, l.labels);
  labelModeChanged();
}

export function setLook(patch: Partial<Look>) {
  look = { ...look, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(look));
  } catch {
    // The look still applies until the tab closes.
  }
  apply(look);
  listeners.forEach((fn) => fn());
}

export function resetLook() {
  setLook(DEFAULT);
}

export function useLook(): Look {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => look,
  );
}

watchBrowserAccent(setSystemAccent);
apply(look);
