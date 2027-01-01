// The pictures a sign-in page can stand in ("The sign-in screens" in the design
// language). The card marks its page with the chosen scene and hands it to
// `stageSignIn`, which draws the picture, answers the pointer and every key, and
// opens the way into the app once the card goes.

import { signInStage, type SignInFlow, type SignInState } from "./signIn.ts";
import { glass } from "./signInScenes/glass.ts";
import { grains } from "./signInScenes/grains.ts";
import { frameMark, loadPicture, MARK_SIZE, type FramedMark, type SignInMark } from "./signInScenes/mark.ts";
import { paper } from "./signInScenes/paper.ts";
import { css, fromHex, mix, paintOnce, runLoop, toRgb, type Colours, type Loop, type Painter, type Place, type Spot } from "./signInScenes/stage.ts";
import { darkShowing, watchDarkShowing } from "./theme.ts";

export type { SignInMark } from "./signInScenes/mark.ts";

/**
 * What a sign-in page looks like: the plain card, the logo cut from sheets of
 * paper, the logo out of loose particles, or the logo in a window of stained
 * glass. The strings go into storage, and what the user reads comes from the
 * translation table.
 */
export type SignInScene = "plain" | "paper" | "grains" | "glass";

/** The scenes in the order a picker shows them. */
export const SIGN_IN_SCENES: readonly SignInScene[] = ["plain", "paper", "grains", "glass"];

export const DEFAULT_SIGN_IN_SCENE: SignInScene = "grains";

/** A stored value as a scene, the default for anything else. */
export function signInScene(value: unknown): SignInScene {
  return SIGN_IN_SCENES.find((scene) => scene === value) ?? DEFAULT_SIGN_IN_SCENE;
}

type Drawn = Exclude<SignInScene, "plain">;

/** The picture a card stands in, or undefined for the plain card. Without a mark there is none to draw. */
export function drawnScene(scene: SignInScene | undefined, mark: SignInMark | undefined): Drawn | undefined {
  const picked = signInScene(scene);
  return mark && picked !== "plain" ? picked : undefined;
}

/** Below this width the form stands under the logo, as in the stylesheet's container query. */
const PHONE = 700;

/** The logo's place on the page: its size as shares of a wide page's height and width, and of a narrow page's width. */
const SIZE: Record<Drawn, { high: number; wide: number; narrow: number }> = {
  paper: { high: 0.58, wide: 0.34, narrow: 0.67 },
  grains: { high: 0.74, wide: 0.44, narrow: 0.84 },
  glass: { high: 0.66, wide: 0.4, narrow: 0.74 },
};

/** How long the way into the app takes, in milliseconds, until the app stands alone. */
const OPENING: Record<Drawn, number> = { paper: 1300, grains: 1350, glass: 1550 };

/** How much of its place the logo fills, where it stands on a ground of its own. */
const FILL = 0.74;
/** The room around a paper sheet for its shadow, as a share of the sheet. */
const ROOM = 0.1;

/**
 * Where the picture stands on a page of this size. `form` is the top left
 * corner of the app's name and the fields under it, which the picture stays
 * clear of. The particles draw the logo larger than its place by `grow`.
 */
export function scenePlace(scene: Drawn, w: number, h: number, form: { left: number; top: number }, grow = 1): Place {
  const { high, wide, narrow } = SIZE[scene];
  if (w >= PHONE) {
    return { w, h, phone: false, at: { x: w * 0.28, y: h / 2, r: Math.min(h * high, w * wide) / 2 }, wall: Math.min(w * 0.665, form.left - w * 0.012) };
  }
  const y = Math.min(h * 0.27, form.top / 2);
  return {
    w,
    h,
    phone: true,
    at: { x: w / 2, y, r: Math.min((w * narrow) / 2, (y * 0.9) / (scene === "grains" ? grow : 1)) },
    wall: Math.min(h * 0.625, form.top - h * 0.05),
  };
}

async function painterOf(scene: Drawn, mark: SignInMark, framed: FramedMark): Promise<Painter> {
  const colours = mark.colours.map(fromHex);
  if (scene === "paper") return paper(colours);
  if (scene === "glass") return glass(colours);
  return grains(colours, await loadPicture(framed.src), framed.grow);
}

/** Draws one sheet of the logo with its shadow, so that moving it costs nothing. */
async function drawSheet(canvas: HTMLCanvasElement, src: string, n: number): Promise<void> {
  const room = MARK_SIZE * ROOM;
  canvas.width = canvas.height = MARK_SIZE + room * 2;
  const picture = await loadPicture(src);
  const g = canvas.getContext("2d")!;
  const shadows = n
    ? [
        [10 + n * 9, 8 + n * 7, 0.32],
        [4, 3, 0.36],
      ]
    : [
        [16, 6, 0.2],
        [2, 2, 0.24],
      ];
  for (const [blur, drop, alpha] of shadows as [number, number, number][]) {
    g.shadowColor = css([58, 42, 10], alpha);
    g.shadowBlur = blur;
    g.shadowOffsetY = drop;
    g.drawImage(picture, room, room, MARK_SIZE, MARK_SIZE);
  }
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, ...children: Node[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = className;
  el.append(...children);
  return el;
}

/** The logo over the canvas. The particles are the logo, so they bring none. */
function logoOf(scene: Drawn, framed: FramedMark): HTMLElement {
  const logo = element("span", "glim-signin-scene-logo");
  logo.style.setProperty("--fill", `${FILL * framed.grow * 100}%`);
  if (scene === "paper") {
    const sheets = framed.sheets.map((src, n) => {
      const canvas = element("canvas", "glim-signin-scene-sheet");
      canvas.style.setProperty("--n", `${n}`);
      void drawSheet(canvas, src, n);
      return canvas;
    });
    logo.style.setProperty("--sheets", `${sheets.length}`);
    logo.append(...sheets);
  } else if (scene === "glass") {
    const picture = element("img", "glim-signin-scene-picture");
    picture.src = framed.src;
    picture.alt = "";
    picture.draggable = false;
    const glint = element("i", "glim-signin-scene-glint");
    glint.style.maskImage = `url("${framed.src}")`;
    logo.append(picture, glint);
  }
  return logo;
}

const SHAKE: Keyframe[] = [
  { offset: 0.15, transform: "translateX(-9px)" },
  { offset: 0.35, transform: "translateX(8px)" },
  { offset: 0.55, transform: "translateX(-9px)" },
  { offset: 0.75, transform: "translateX(8px)" },
  { offset: 0.9, transform: "translateX(-3px)" },
];

/** Turns a logo of any colours red and keeps its light and dark. */
const RED = "grayscale(1) contrast(.6) brightness(.6) sepia(1) hue-rotate(-50deg) saturate(8)";

const REDDEN: Keyframe[] = [
  { offset: 0.1, filter: RED },
  { offset: 0.55, filter: RED },
];

/** The sheets of the logo slip apart on a refusal, each from the middle one its own way. */
function slip(off: number, reach: number): Keyframe[] {
  const by = off * reach;
  return [
    { offset: 0.3, transform: `rotate(${by * 4}deg) translateX(${by * 4}%)` },
    { offset: 0.6, transform: `rotate(${by * -2.4}deg)` },
  ];
}

/** How far the page's motion level lets things move, 0 where nothing may. */
const reachOf = (page: HTMLElement) => parseFloat(getComputedStyle(page).getPropertyValue("--motion-signin-reach")) || 0;

function onRefusal(flow: Pick<SignInFlow, "state" | "subscribe">, refuse: () => void): () => void {
  let seen = flow.state().refusal?.count;
  return flow.subscribe(() => {
    const count = flow.state().refusal?.count;
    if (count !== undefined && count !== seen) refuse();
    seen = count;
  });
}

const shakeForm = (page: HTMLElement) => page.querySelector(".glim-signin-form")?.animate(SHAKE, 420);

/** A refusal on the plain card, whose logo stands on the card itself. */
function refusePlain(page: HTMLElement): void {
  if (!reachOf(page)) return;
  shakeForm(page);
  const logo = page.querySelector(".glim-signin-logo");
  logo?.animate(SHAKE, 420);
  logo?.animate(REDDEN, 900);
}

/**
 * Lets a part that joined the form stand at once. A button is a new element
 * each time the box for its tip comes or goes, and would fade in again.
 */
function settle(part: Node): void {
  if (!(part instanceof Element)) return;
  for (const a of part.getAnimations()) if (a instanceof CSSAnimation && a.animationName === "glim-signin-rise") a.cancel();
}

/** Whether the flow has just let the person in, or is about to. */
function entering(was: SignInState, now: SignInState): boolean {
  const works = (s: SignInState) => s.busy === "signIn" || s.busy === "passkey" || s.busy === "setPassword";
  return works(now) || (works(was) && !now.error && !now.needCode);
}

/**
 * Lets the picture stand over the app for a moment and go. The form fades as a
 * copy, since the framework has taken the real one away by then.
 */
function openWay(page: HTMLElement, stage: HTMLElement, box: DOMRect, scene: Drawn, app: Element | null): void {
  const form = page.querySelector(".glim-signin-card")?.cloneNode(true) as HTMLElement | undefined;
  page.querySelectorAll<HTMLInputElement>(".glim-signin-card input").forEach((field, i) => {
    const copy = form!.querySelectorAll("input")[i]!;
    // A password manager would take a second password field for a new form.
    copy.type = "text";
    copy.value = /password|confirm/i.test(field.dataset.signinField ?? "") ? "•".repeat(field.value.length) : field.value;
  });
  form?.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));

  const over = element("div", `${page.className} glim-signin-opening`, stage);
  if (form) over.append(form);
  over.dataset.scene = scene;
  over.inert = true;
  Object.assign(over.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  document.body.append(over);

  if (app && app !== document.body) {
    // The framework may put the app in only after it has taken the form away.
    queueMicrotask(() => {
      const seen = app.getBoundingClientRect();
      // On a page that scrolls, a transform would move its fixed parts along.
      const whole = seen.top === 0 && seen.height <= innerHeight;
      const framed = app.querySelector(":scope > .glim-window-bar");
      for (const part of framed ? [...app.children].filter((el) => el !== framed) : [app]) {
        part.animate(
          [
            { opacity: 0, transform: whole ? "scale(.94)" : "none" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 800, delay: 350, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" },
        );
      }
    });
  }
  setTimeout(() => over.remove(), OPENING[scene]);
}

/**
 * Draws the scene behind the card on `page`, the card's outermost element, and
 * returns the function that takes it away. Call that one while the card goes:
 * where the flow has let the person in, the way into the app opens. The plain
 * card has no scene and only answers a refusal.
 */
export function stageSignIn(page: HTMLElement, flow: Pick<SignInFlow, "state" | "subscribe">, scene: SignInScene | undefined, mark: SignInMark | undefined): () => void {
  const drawn = drawnScene(scene, mark);
  if (!drawn) return onRefusal(flow, () => refusePlain(page));
  const framed = frameMark(mark!);
  const canvas = element("canvas", "glim-signin-scene-canvas");
  const logo = logoOf(drawn, framed);
  const stage = element("div", "glim-signin-scene", canvas, logo);
  stage.setAttribute("aria-hidden", "true");
  stage.style.setProperty("--scene-light", mark!.colours[3]);
  stage.style.setProperty("--scene-metal", mark!.colours[4]);
  page.prepend(stage);
  const app = page.parentElement;
  const card = page.querySelector<HTMLElement>(".glim-signin-card")!;
  const head = card.querySelector<HTMLElement>(".glim-signin-head")!;

  let gone = false;
  let painter: Painter | undefined;
  let loop: Loop | undefined;
  let reach = 0;
  let box = page.getBoundingClientRect();

  const place = (): Place => {
    box = page.getBoundingClientRect();
    return scenePlace(drawn, stage.clientWidth, stage.clientHeight, { left: card.offsetLeft, top: card.offsetTop + head.offsetTop }, framed.grow);
  };
  const colours = (): Colours => ({ dark: darkShowing(), ground: toRgb(getComputedStyle(page).backgroundColor) });
  const onStand = ({ x, y, r }: Spot) => {
    Object.assign(logo.style, { left: `${x - r}px`, top: `${y - r}px`, width: `${r * 2}px`, height: `${r * 2}px` });
  };

  function start() {
    loop?.stop();
    reach = reachOf(page);
    loop = runLoop(canvas, painter!, { place, colours, reach, onStand });
  }
  /** The theme, the ground tone and the motion level all live on the root element. */
  function refresh() {
    if (!painter) return;
    if (reachOf(page) === reach) loop!.relay();
    else start();
  }

  void painterOf(drawn, mark!, framed).then((ready) => {
    if (gone) return;
    painter = ready;
    start();
  });

  const resized = new ResizeObserver(() => loop?.relay());
  resized.observe(stage);
  let step = signInStage(flow.state());
  const reshaped = new MutationObserver((changes) => {
    const now = signInStage(flow.state());
    if (now === step) changes.forEach(({ addedNodes }) => addedNodes.forEach(settle));
    step = now;
    loop?.relay();
  });
  reshaped.observe(card, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  const styled = new MutationObserver(refresh);
  styled.observe(document.documentElement, { attributes: true });
  const unwatchDark = watchDarkShowing(refresh);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  calm.addEventListener("change", refresh);

  const on = new AbortController();
  const { signal } = on;
  for (const type of ["pointerdown", "pointermove"] as const) {
    page.addEventListener(type, (e) => loop?.point({ x: e.clientX - box.left, y: e.clientY - box.top }), { signal });
  }
  page.addEventListener("pointerleave", () => loop?.point(null), { signal });
  page.addEventListener("input", () => loop?.strike(), { signal });

  // A field that joins later rises at once.
  const entered = setTimeout(() => page.style.setProperty("--signin-wait", "0ms"), 1500);

  let was = flow.state();
  let inside = false;
  const unwatchRefusals = onRefusal(flow, refuse);
  const unsubscribe = flow.subscribe(() => {
    const now = flow.state();
    if (now.busy !== was.busy) inside = entering(was, now);
    was = now;
  });

  function refuse() {
    loop?.refuse();
    if (!reach) return;
    shakeForm(page);
    const sheets = [...logo.querySelectorAll(".glim-signin-scene-sheet")];
    sheets.forEach((sheet, n) => sheet.animate(slip(n - (sheets.length - 1) / 2, reach), { duration: 500, delay: n * 35, easing: "ease-out" }));
  }

  return () => {
    gone = true;
    unwatchRefusals();
    unsubscribe();
    on.abort();
    resized.disconnect();
    reshaped.disconnect();
    clearTimeout(entered);
    styled.disconnect();
    unwatchDark();
    calm.removeEventListener("change", refresh);
    if (inside && reach && loop) {
      openWay(page, stage, box, drawn, app);
      loop.leave();
    } else {
      loop?.stop();
      stage.remove();
    }
  };
}

/** The size a small picture of a scene is laid out for, a common desktop window. */
const SKETCH = { w: 1280, h: 720 };

/**
 * Paints a scene in small on `canvas`, with the app's own logo and the form
 * hinted at, for a picker. The colours are the page's own, so it wants painting
 * again when the theme changes.
 */
export async function sketchSignIn(canvas: HTMLCanvasElement, scene: SignInScene, mark: SignInMark): Promise<void> {
  const { w, h } = SKETCH;
  const framed = frameMark(mark);
  // As text the tokens still hold light-dark(), which no canvas reads. As a colour they are resolved,
  // and an app's transition on colours would hand back the one it starts from.
  canvas.style.transition = "none";
  const colour = (name: string) => {
    canvas.style.color = `var(${name})`;
    const found = toRgb(getComputedStyle(canvas).color);
    canvas.style.color = "";
    return found;
  };
  const ground = colour("--stone-ground");
  const text = colour("--stone-text");
  const accent = colour("--accent");
  const surface = colour("--stone-surface");
  canvas.style.transition = "";
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const g = sheet.getContext("2d")!;
  g.fillStyle = css(ground);
  g.fillRect(0, 0, w, h);

  const bar = (x: number, y: number, width: number, height: number, fill: string, round = 12) => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, width, height, round);
    g.fill();
  };
  const form = (x: number, y: number, width: number) => {
    bar(x, y, width, 54, css(mix(ground, text, 0.14)));
    bar(x, y + 74, width, 54, css(accent));
    bar(x + width * 0.3, y + 154, width * 0.4, 14, css(mix(ground, text, 0.4)), 7);
  };

  if (scene === "plain") {
    const picture = await loadPicture(framed.src);
    bar(430, 60, 420, 600, css(surface), 24);
    g.drawImage(picture, 640 - 100 * framed.grow, 200 - 100 * framed.grow, 200 * framed.grow, 200 * framed.grow);
    bar(550, 340, 180, 26, css(mix(ground, text, 0.8)), 8);
    form(470, 420, 340);
  } else {
    const place = scenePlace(scene, w, h, { left: 810, top: 200 }, framed.grow);
    const { x, y, r } = place.at;
    paintOnce(g, await painterOf(scene, mark, framed), place, { dark: darkShowing(), ground });
    const side = r * 2 * FILL * framed.grow;
    if (scene === "paper") {
      const cut = document.createElement("canvas");
      const outer = side * (1 + ROOM * 2);
      for (const [n, src] of framed.sheets.entries()) {
        await drawSheet(cut, src, n);
        g.drawImage(cut, x - outer / 2, y - outer / 2, outer, outer);
      }
    } else if (scene === "glass") {
      const disc = g.createRadialGradient(x, y - r * 0.24, 0, x, y - r * 0.24, r * 1.36);
      disc.addColorStop(0, css(mix(ground, fromHex(mark.colours[3]), 0.18)));
      disc.addColorStop(1, css(ground));
      g.fillStyle = disc;
      g.strokeStyle = "#c8963f";
      g.lineWidth = 6;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.drawImage(await loadPicture(framed.src), x - side / 2, y - side / 2, side, side);
    }
    bar(810, 215, 300, 56, css(mix(ground, text, 0.8)), 12);
    form(810, 325, 340);
  }

  canvas.width = w / 2;
  canvas.height = h / 2;
  const small = canvas.getContext("2d")!;
  small.imageSmoothingQuality = "high";
  small.drawImage(sheet, 0, 0, w / 2, h / 2);
}
