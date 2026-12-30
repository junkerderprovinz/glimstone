import { BLACK, WHITE, clamp, css, easeOut, mix, smooth, type Frame, type Painter, type Rgb } from "./stage.ts";

const SHEETS = 9;
const POINTS = 120;
const GOLD: Rgb = [242, 204, 118];
const RED: Rgb = [178, 38, 42];
const TURN = Math.PI * 2;
const ROUND = Array.from({ length: POINTS + 1 }, (_, i) => [Math.cos((i / POINTS) * TURN), Math.sin((i / POINTS) * TURN)] as const);

/** How far out the outermost sheet's edge lies, in radii of the innermost. */
const OUT = 2.8;
/** Every other sheet turns and slides the other way. */
const side = (i: number) => (i % 2 ? 1 : -1);

/** Shadows are blurred on a canvas this many times smaller, soft without rings and cheap enough for every frame. */
const SMALL = 6;
/** Draws a shape far off the canvas, so that only its shadow lands on it. */
const ASIDE = 5000;

/** Sheets of cut paper, one behind the other. Each hangs on its own spring and slides away from the pointer by itself. */
export function paper(colours: readonly Rgb[]): Painter {
  const [c0, c1, c2, c3, c4] = colours as [Rgb, Rgb, Rgb, Rgb, Rgb];
  const small = document.createElement("canvas");
  const shadow = small.getContext("2d")!;
  const hung = Array.from({ length: SHEETS }, () => ({ x: 0, y: 0, grow: 0, turn: 0, vx: 0, vy: 0, vgrow: 0, vturn: 0 }));
  let hover = 0;
  let leanX = 0;
  let leanY = 0;
  let stretch = 1;
  /** How far out the edge of a sheet lies, in radii of the innermost. `t` runs from 0 at the logo to 1. */
  const edge = (t: number) => 1 + (t * 1.35 + t * t * 0.45) * stretch;

  function swing(f: Frame) {
    const { at, pointer, s, dt, reach, still } = f;
    if (still) return;
    const px = pointer ? (pointer.x - at.x) / at.r : 0;
    const py = pointer ? (pointer.y - at.y) / at.r : 0;
    const away = Math.max(0.001, Math.hypot(px, py));
    const over = pointer ? 1 - smooth(1.9, 3, away) : 0;
    // The sheets follow the pointer with some weight, and sway a little without one.
    const go = 1 - Math.exp(-dt * 5.5);
    hover += (over - hover) * go;
    leanX += ((pointer ? px : Math.sin(s * 0.4) * 0.5) - leanX) * go;
    leanY += ((pointer ? py : Math.cos(s * 0.33) * 0.5) - leanY) * go;
    const lean = Math.max(0.001, Math.hypot(leanX, leanY));
    const slide = (Math.min(1.6, lean) * 0.13 * reach) / lean;
    hung.forEach((q, i) => {
      // The innermost sheet frames the logo, and the logo lies still.
      if (!i) return;
      const t = i / (SHEETS - 1);
      const middle = ((edge(t) + edge(Math.min(1, t + 1 / (SHEETS - 1)))) / 2) * (1 + hover * 0.3);
      // The sheet under the pointer goes furthest, its neighbours less and to the other side.
      const close = over * Math.exp(-(((away - middle) / 0.34) ** 2)) * reach;
      const push = (close * 0.34 * Math.min(1, 0.35 + t)) / away;
      const aside = (side(i) * over * reach * (0.07 + t * 0.12)) / away;
      const drift = 0.012 + t * 0.03;
      const stiff = 70 - t * 44 - (i % 3) * 7;
      const drag = Math.sqrt(stiff) * 1.15;
      const x = -leanX * slide * t + px * push - py * aside + Math.sin(s * 0.5 + i * 2.1) * drift;
      const y = -leanY * slide * t + py * push + px * aside + Math.cos(s * 0.43 + i * 1.7) * drift;
      const grow = hover * reach * (0.03 + t * 0.55) + close * 0.16;
      const turn = side(i) * (over * reach * 0.16 + close * 0.3);
      q.vx += ((x - q.x) * stiff - q.vx * drag) * dt;
      q.vy += ((y - q.y) * stiff - q.vy * drag) * dt;
      q.vgrow += ((grow - q.grow) * stiff - q.vgrow * drag) * dt;
      q.vturn += ((turn - q.turn) * stiff - q.vturn * drag) * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.grow += q.vgrow * dt;
      q.turn += q.vturn * dt;
    });
  }

  /** The outline of the hole in sheet `i`, `more` pixels wider. */
  function hole(f: Frame, i: number, hurt: number, more = 0): Path2D {
    const { at, s, struck, away, still, phone } = f;
    const q = hung[i]!;
    const t = i / (SHEETS - 1);
    const come = still ? 1 : easeOut((s - 0.1 - (1 - t) * 0.5) / 1.1);
    const out = away ? Math.max(0, away - (SHEETS - 1 - i) * 0.035) ** 2.4 * Math.hypot(f.w, f.h) * 1.7 : 0;
    const lobes = 3 + (i % 3);
    const uneven = 0.022 + t * 0.055;
    const spin = s * (i % 2 ? 0.04 : -0.034) + i * 1.9 + q.turn;
    const wave = Math.max(0, 1 - Math.abs(struck * 11 - i) / 1.8) * 0.04;
    const radius = at.r * (edge(t) + q.grow) * (0.15 + come * 0.85) * (1 + wave - hurt * 0.09 * (1 - t * 0.4));
    const dx = q.x * at.r;
    const dy = q.y * at.r;
    const lean = Math.max(0.001, Math.hypot(leanX, leanY));
    const swell = Math.min(1, lean) * hover * 0.3 * Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.12));
    const room = ((phone ? f.wall - at.y : f.wall - at.x) * 0.88 - Math.max(0, phone ? dy : dx)) * (0.9 + t * 0.1);
    const path = new Path2D();
    ROUND.forEach(([x, y], j) => {
      const a = (j / POINTS) * TURN;
      let r = radius * (1 + Math.max(0, (x * leanX + y * leanY) / lean) ** 3 * swell);
      // Towards the form the sheets come to rest before it, on every other side they run out of the
      // picture. The innermost stays round, so that the logo stands in its middle.
      const to = phone ? y : x;
      if (i && to > 0) r /= (1 + (r / Math.max(1, room / to)) ** 4) ** 0.25;
      r = r * (1 + uneven * Math.sin(a * lobes + spin * lobes) + uneven * 0.45 * Math.sin(a * 2 - spin * 2)) + out + more;
      path.lineTo(at.x + dx + x * r, at.y + dy + y * r);
    });
    path.closePath();
    return path;
  }

  return {
    // On a tall page the sheets spread further, so that they still run out of the picture.
    lay({ at }) {
      stretch = Math.max(1, ((Math.hypot(at.x, at.y) * 1.1) / at.r - 1) / (OUT - 1));
    },

    paint(f) {
      const { g, w, h, at, dark, ground, bad, away } = f;
      swing(f);
      const hurt = bad < 0.9 ? Math.sin((bad / 0.9) * Math.PI) : 0;
      const shade = mix(c0, BLACK, dark ? 0.72 : 0.15);
      const light: Rgb = dark ? [250, 245, 233] : [255, 253, 247];
      const ramp = dark ? [c3, c2, c1, mix(c0, ground, 0.25)] : [mix(c2, c3, 0.4), c3, mix(c3, ground, 0.5), mix(c3, ground, 0.82)];

      g.save();
      g.globalAlpha = 1 - smooth(0, 0.5, away);
      const lamp = g.createRadialGradient(at.x, at.y - at.r * 0.1, at.r * 0.2, at.x, at.y, at.r * 1.2);
      lamp.addColorStop(0, css(light));
      lamp.addColorStop(0.6, css(light));
      lamp.addColorStop(1, css(mix(light, GOLD, 0.42)));
      g.fillStyle = lamp;
      g.fill(hole(f, 0, hurt));
      g.restore();

      const sw = Math.ceil(w / SMALL);
      const sh = Math.ceil(h / SMALL);
      if (small.width !== sw || small.height !== sh) {
        small.width = sw;
        small.height = sh;
      }
      const soft = at.r / 270;
      const span = at.r * 2.6;
      for (let i = 0; i < SHEETS; i++) {
        const t = i / (SHEETS - 1);
        const last = i === SHEETS - 1;
        const step = Math.max(0, (i - 1) / (SHEETS - 3)) * 3;
        const low = Math.min(2, Math.floor(step));
        // The outermost sheet is the page itself, so the form stands on its ground.
        const plain = last ? ground : i ? mix(ramp[low]!, ramp[low + 1]!, clamp(step - low)) : mix(c4, [255, 244, 214], dark ? 0.1 : 0.3);
        const tone = mix(plain, RED, hurt * 0.55);
        const own = hole(f, i, hurt);
        const whole = new Path2D();
        whole.rect(-90, -90, w + 180, h + 180);
        whole.addPath(own);

        shadow.setTransform(1, 0, 0, 1, 0, 0);
        shadow.clearRect(0, 0, sw, sh);
        shadow.setTransform(1 / SMALL, 0, 0, 1 / SMALL, -ASIDE, 0);
        shadow.shadowOffsetX = ASIDE;
        for (const [blur, drop, alpha] of [
          [7, 3, dark ? 0.55 : 0.2],
          [34 + t * 26, 12 + t * 10, dark ? 0.62 : 0.3],
        ] as const) {
          shadow.shadowColor = css(shade, alpha);
          shadow.shadowBlur = (blur / 3) * soft;
          shadow.shadowOffsetY = (drop / SMALL) * soft;
          shadow.fill(whole, "evenodd");
        }
        g.save();
        g.clip(own);
        g.imageSmoothingQuality = "high";
        g.drawImage(small, 0, 0, sw * SMALL, sh * SMALL);
        g.restore();

        // The next sheet covers the rest, so only what shows inside its hole needs paint.
        const seen = last ? whole : new Path2D(own);
        if (!last) seen.addPath(hole(f, i + 1, hurt, 3));
        const face = g.createLinearGradient(at.x - span, at.y - span, at.x + span, at.y + span);
        face.addColorStop(0, css(last ? tone : mix(tone, WHITE, dark ? 0.13 : 0.2)));
        face.addColorStop(0.5, css(tone));
        face.addColorStop(1, css(last ? tone : mix(tone, BLACK, dark ? 0.26 : 0.1)));
        g.fillStyle = face;
        g.fill(seen, "evenodd");
      }
    },
  };
}
