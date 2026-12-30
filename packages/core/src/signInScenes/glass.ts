import { WHITE, clamp, easeOut, mix, rand, smooth, type Frame, type Painter, type Rgb } from "./stage.ts";

type Point = readonly [x: number, y: number];

interface Pane {
  corners: Point[];
  x: number;
  y: number;
  /** How bright the pane is by itself, about 0 to 1. */
  tone: number;
  /** The distance to the rim of the middle pane. */
  far: number;
  /** The pane's own number between 0 and 1. */
  own: number;
  size: number;
  ramp: readonly Rgb[];
}

/** Bronze to pale gold, the logos' metal, for the panes around the logo. */
const METAL: readonly Rgb[] = [
  [74, 46, 18],
  [130, 88, 36],
  [190, 136, 52],
  [230, 188, 89],
  [250, 222, 156],
];
const RED: Rgb = [170, 38, 40];
const LEAD = "#101114";
const TURN = Math.PI * 2;

/** Leaded glass around the logo, a rose window whose light wanders and which comes apart towards the form. */
export function glass(colours: readonly Rgb[]): Painter {
  // Without the metal at the end, which would turn blue panes green.
  const cool = [...colours.slice(0, 4), mix(colours[3]!, WHITE, 0.45)];
  let panes: Pane[] = [];

  function lay({ w, h, at }: Frame) {
    const step = Math.max(54, Math.min(w, h) / 8.5);
    const corners: Point[] = [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h],
    ];
    const end = Math.max(...corners.map(([x, y]) => Math.hypot(x - at.x, y - at.y))) + step;
    const on = (r: number, a: number): Point => [at.x + Math.sin(a) * r, at.y - Math.cos(a) * r];
    panes = [];
    const add = (tone: number, ...shape: Point[]) => {
      const x = shape.reduce((sum, c) => sum + c[0], 0) / shape.length;
      const y = shape.reduce((sum, c) => sum + c[1], 0) / shape.length;
      if (x < -step * 2 || x > w + step * 2 || y < -step * 2 || y > h + step * 2) return;
      const seed = rand(panes.length + 9);
      const far = Math.hypot(x - at.x, y - at.y) - at.r;
      panes.push({
        corners: shape,
        x,
        y,
        tone,
        far,
        own: seed,
        size: Math.max(...shape.map((c) => Math.hypot(c[0] - x, c[1] - y))),
        ramp: far / at.r < 0.22 + seed * 0.42 ? METAL : cool,
      });
    };

    // Three kinds of ring take turns. Each ring's lead lines meet the next one's, so the count only
    // doubles where the panes would grow too wide.
    let count = Math.max(12, Math.round((at.r * TURN) / step / 4) * 4);
    for (let k = 0, r = at.r; r < end; k++) {
      const kind = k % 3;
      const outer = r + step * [0.62, 1.4, 0.75][kind]!;
      const mid = (r + outer) / 2;
      const width = TURN / count;
      const cut = outer * width > step * 1.5;
      for (let i = 0; i < count; i++) {
        const a = i * width;
        const l = a - width / 2;
        const e = a + width / 2;
        const more = rand(k * 31 + i * 7) * 0.12;
        if (kind === 1) {
          const west = on(mid, a - width * 0.3);
          const east = on(mid, a + width * 0.3);
          add(0.95 + more, on(r, a), east, on(outer, a), west);
          add(0.12 + more, on(r, l), on(r, a), west, on(mid, l));
          add(0.12 + more, on(r, a), on(r, e), on(mid, e), east);
          add(0.4 + more, on(mid, l), west, on(outer, a), on(outer, l));
          add(0.4 + more, east, on(mid, e), on(outer, e), on(outer, a));
        } else if (kind === 2 && cut) {
          add(0.3 + more, on(r, l), on(r, a), on(outer, a), on(outer, l));
          add(0.64 + more, on(r, a), on(r, e), on(outer, e), on(outer, a));
        } else if (kind === 2) add((i % 2 ? 0.3 : 0.64) + more, on(r, l), on(r, a), on(r, e), on(outer, e), on(outer, a), on(outer, l));
        else {
          add(0.62 + more, on(r, l), on(r, a), on(r, e), on(outer, a));
          add(0.05 + more, on(r, e), on(outer, a), on(outer, e), on(outer, a + width));
        }
      }
      r = outer;
      if (kind === 2 && cut) count *= 2;
    }
  }

  function paint({ g, w, h, s, at, pointer, reach, struck, bad, away, still, phone, wall }: Frame) {
    const wide = Math.hypot(w, h) / 2;
    const beam = Math.max(w, h) * 0.36;
    const red = clamp(1 - bad / 0.9) * 0.65;
    const sun: Point = [w * (0.5 + 0.42 * Math.sin(s * 0.23)), h * (0.42 + 0.36 * Math.cos(s * 0.31))];
    const moon: Point = [w * (0.5 + 0.45 * Math.cos(s * 0.17 + 2)), h * (0.5 + 0.4 * Math.sin(s * 0.21 + 1))];
    g.lineJoin = "round";
    g.lineWidth = 3;
    g.strokeStyle = LEAD;
    for (const q of panes) {
      const come = still ? 1 : easeOut((s - 0.05 - (q.far / wide) * 0.7) / 0.55);
      const gone = away ? clamp((away - (q.far / wide) * 0.38) / 0.75) ** 2 : 0;
      // How far the pane has come loose towards the form, 0 to 1.
      const l = smooth(wall * 0.655, wall * 0.985, phone ? q.y + (q.own - 0.5) * 0.09 * h : q.x + (q.own - 0.5) * 0.09 * w);
      if (!come || l >= 1 || gone >= 1) continue;
      const near = (x: number, y: number, r: number) => Math.exp(-((q.x - x) ** 2 + (q.y - y) ** 2) / (r * r));
      let light = 0.02 + q.tone * 0.56 + near(...sun, beam) * 0.45 + near(...moon, beam * 0.8) * 0.3 + Math.sin(s * 0.9 + q.tone * 30) * 0.03;
      if (pointer) light += near(pointer.x, pointer.y, 150) * 0.4 * reach;
      light += Math.exp(-(((q.far - struck * 900) / 90) ** 2)) * 0.5 * Math.max(0, 1 - struck);
      const step = Math.min(0.999, clamp(light * 0.9)) * (q.ramp.length - 1);
      const low = Math.floor(step);
      const colour = mix(mix(q.ramp[low]!, q.ramp[low + 1]!, step - low), RED, red * near(at.x, at.y, wide));

      const turn = q.own * 2 - 1;
      const sway = l * Math.sin(s * 0.8 + turn * 9);
      const scale = (1 - gone * 0.75) * (0.3 + 0.7 * come) * (1 - l * 0.62);
      const x = q.x + (q.x - at.x) * gone * 1.5 + l * (24 + turn * 40) + sway * 5;
      const y = q.y + (q.y - at.y) * gone * 1.5 + l * turn * 36 + sway * 7;
      // A shard that drifts towards the form is gone before it gets there.
      const edge = (phone ? y : x) + q.size * scale;
      g.save();
      g.translate(x, y);
      g.rotate(turn * (gone * 2.4 + (1 - come) * 0.9 + l * 1.1) + sway * 0.05);
      g.scale(scale, scale);
      g.globalAlpha = come * (1 - gone) * (1 - l * l * 0.7) * (away ? 1 : clamp((wall - edge) / 60));
      g.beginPath();
      for (const [x, y] of q.corners) g.lineTo(x - q.x, y - q.y);
      g.closePath();
      // Hand-made glass is never one flat colour: each pane runs from a lit corner to a deeper one.
      const dx = Math.sin(turn * 3) * q.size;
      const dy = -Math.cos(turn * 3) * q.size;
      const run = g.createLinearGradient(dx, dy, -dx, -dy);
      run.addColorStop(0, `rgb(${mix(colour, WHITE, 0.16 + q.tone * 0.12)})`);
      run.addColorStop(0.55, `rgb(${colour})`);
      run.addColorStop(1, `rgb(${mix(colour, [0, 0, 0], 0.26)})`);
      g.fillStyle = run;
      g.fill();
      g.stroke();
      g.restore();
    }
  }

  return { lay, paint };
}
