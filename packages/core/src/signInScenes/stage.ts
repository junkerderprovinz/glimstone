// The drawing loop behind the sign-in screens ("The sign-in screens" in the
// design language): it measures the page, keeps the clock and hands every frame
// to a painter.

export type Rgb = readonly [number, number, number];

/** A round place on the canvas, in CSS pixels. */
export interface Spot {
  x: number;
  y: number;
  r: number;
}

/** Where a picture stands on the page. */
export interface Place {
  w: number;
  h: number;
  /** Where the logo stands. */
  at: Spot;
  /** A narrow page, with the form under the logo instead of beside it. */
  phone: boolean;
  /** How far the picture may come towards the form, along x or, on a phone, along y. */
  wall: number;
}

export interface Colours {
  dark: boolean;
  /** The page's own ground. */
  ground: Rgb;
}

/** What a painter gets for every frame. Times are in seconds. A key or a refusal that has not come yet counts as long ago. */
export interface Frame extends Place, Colours {
  g: CanvasRenderingContext2D;
  /** Seconds since the picture came up. */
  s: number;
  dt: number;
  pointer: { x: number; y: number } | null;
  /** How far things go from the pointer, `--motion-signin-reach`. */
  reach: number;
  still: boolean;
  /** Since the last key. */
  struck: number;
  /** Since the last refusal. */
  bad: number;
  /** Since the way in opened, 0 before. */
  away: number;
}

export interface Painter {
  /** Called whenever the page changes its size. */
  lay?(f: Frame): void;
  paint(f: Frame): void;
}

export const LONG_AGO = 99;
/** The clock of a picture that does not move, late enough for everything to have arrived. */
const ARRIVED = 40;
/** A page left open repaints for this long after the last touch, then stands still until the next. */
const REST = 180;
/** By then every picture has left the page. */
const GONE = 1.8;

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 3;
export const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/** The same number between 0 and 1 for the same seed, so a picture looks alike on every visit. */
export const rand = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => Math.round(a[i]! + (b[i]! - a[i]!) * t)) as unknown as Rgb;
export const css = (c: Rgb, alpha = 1) => `rgb(${c.join(" ")} / ${alpha})`;
export const fromHex = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;

export const BLACK: Rgb = [0, 0, 0];
export const WHITE: Rgb = [255, 255, 255];

/** Any CSS colour as numbers. A browser hands `oklch()` back as written, so one painted pixel answers. */
export function toRgb(colour: string): Rgb {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const g = probe.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = colour;
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return [r!, gr!, b!];
}

/** Draws one resting frame, for a picture of the screen in small. */
export function paintOnce(g: CanvasRenderingContext2D, painter: Painter, place: Place, colours: Colours): void {
  const f: Frame = { ...place, ...colours, g, s: ARRIVED, dt: 0, pointer: null, reach: 0, still: true, struck: LONG_AGO, bad: LONG_AGO, away: 0 };
  painter.lay?.(f);
  painter.paint(f);
}

export interface Loop {
  point(at: { x: number; y: number } | null): void;
  strike(): void;
  refuse(): void;
  leave(): void;
  /** Measures the page again and paints. */
  relay(): void;
  stop(): void;
}

export interface LoopOptions {
  place: () => Place;
  colours: () => Colours;
  reach: number;
  /** Told whenever the logo's place on the page changes. */
  onStand: (at: Spot) => void;
}

export function runLoop(canvas: HTMLCanvasElement, painter: Painter, { place, colours, reach, onStand }: LoopOptions): Loop {
  const still = reach === 0;
  const f: Frame = {
    g: canvas.getContext("2d")!,
    w: 0,
    h: 0,
    at: { x: 0, y: 0, r: 80 },
    phone: false,
    wall: 0,
    dark: true,
    ground: BLACK,
    s: still ? ARRIVED : 0,
    dt: 0,
    pointer: null,
    reach,
    still,
    struck: LONG_AGO,
    bad: LONG_AGO,
    away: 0,
  };
  let goal: Place | undefined;
  let frame = 0;
  let last = 0;
  let quiet = 0;
  let leaving = false;

  function stand(at: Spot) {
    f.at = at;
    onStand(at);
    painter.lay?.(f);
  }

  function measure() {
    const next = place();
    if (!next.w || !next.h) return;
    goal = next;
    Object.assign(f, colours());
    if (!still && next.w === f.w && next.h === f.h) return;
    f.w = next.w;
    f.h = next.h;
    f.phone = next.phone;
    f.wall = next.wall;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = f.w * dpr;
    canvas.height = f.h * dpr;
    f.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    stand(next.at);
  }

  /** A form that grows or shrinks moves the picture over instead of making it jump. */
  function follow() {
    if (!goal) return;
    const go = 1 - Math.exp(-f.dt * 7);
    f.wall += (goal.wall - f.wall) * go;
    const { at } = goal;
    const off = Math.max(Math.abs(at.x - f.at.x), Math.abs(at.y - f.at.y), Math.abs(at.r - f.at.r));
    if (off > 0.3) stand({ x: f.at.x + (at.x - f.at.x) * go, y: f.at.y + (at.y - f.at.y) * go, r: f.at.r + (at.r - f.at.r) * go });
  }

  function paint() {
    if (!f.w) return;
    f.g.clearRect(0, 0, f.w, f.h);
    painter.paint(f);
  }

  function tick(now: number) {
    frame = 0;
    f.dt = Math.min(0.04, Math.max(0, now - last) / 1000);
    last = now;
    quiet += f.dt;
    f.s += f.dt;
    f.struck = Math.min(LONG_AGO, f.struck + f.dt);
    f.bad = Math.min(LONG_AGO, f.bad + f.dt);
    if (leaving) f.away += f.dt;
    follow();
    paint();
    if (f.away < GONE && quiet < REST) frame = requestAnimationFrame(tick);
  }

  function wake() {
    quiet = 0;
    if (still || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  measure();
  if (still) paint();
  else wake();

  return {
    point(at) {
      f.pointer = at;
      wake();
    },
    // A still picture is drawn again when the page changes and would show a wave or a refusal for good.
    strike() {
      if (still) return;
      f.struck = 0;
      wake();
    },
    refuse() {
      if (still) return;
      f.bad = 0;
      wake();
    },
    leave() {
      f.pointer = null;
      leaving = true;
      wake();
    },
    relay() {
      measure();
      if (still) paint();
      else wake();
    },
    stop() {
      cancelAnimationFrame(frame);
    },
  };
}
