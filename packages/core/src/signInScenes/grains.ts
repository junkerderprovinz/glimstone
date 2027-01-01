import { css, mix, rand, smooth, type Frame, type Painter, type Rgb } from "./stage.ts";

interface Grain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Where the grain belongs in the logo, from the logo's middle, as shares of its size. */
  u: number;
  v: number;
  /** How far a refusal throws the grain, as shares of the logo's radius. */
  outX: number;
  outY: number;
  rgb: Rgb;
  /** `rgb` as the canvas takes it. */
  colour: string;
  /** The grain's own number between 0 and 1. */
  own: number;
  loose: boolean;
}

/** How many of a hundred grains never settle. */
const LOOSE = 0.075;
/** What the grains turn on a refusal. */
const RED: Rgb = [226, 44, 46];
/** How long a refusal drives the grains apart, in seconds. */
const BURST = 0.45;

/** A grain's way out of the logo's middle. Each goes its own distance and a little aside, or the logo would only look larger. */
function outOf(u: number, v: number, own: number) {
  const way = Math.atan2(v, u) + ((own * 31) % 1) - 0.5;
  const far = 0.1 + ((own * 57) % 1) * 0.7;
  return { outX: Math.cos(way) * far, outY: Math.sin(way) * far };
}

/** `way` slowed down towards a wall that is `room` away, which it never passes. */
const shortOf = (way: number, room: number) => (way > 0 ? Math.max(0, room) * (1 - Math.exp(-way / Math.max(1, room))) : way);

/** The logo out of thousands of loose grains. The pointer blows them apart, and every key sends a wave through them. */
export function grains(colours: readonly Rgb[], picture: HTMLImageElement, grow: number): Painter {
  const [, , c2, c3] = colours as [Rgb, Rgb, Rgb, Rgb, Rgb];
  let all: Grain[] = [];
  let rows = 0;

  return {
    lay({ w, h, phone }) {
      const n = Math.round((phone ? 156 : 164) * grow);
      if (n === rows) return;
      rows = n;
      const off = document.createElement("canvas");
      off.width = off.height = n;
      const raster = off.getContext("2d", { willReadFrequently: true })!;
      raster.drawImage(picture, 0, 0, n, n);
      const pixels = raster.getImageData(0, 0, n, n).data;
      all = [];
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const i = (y * n + x) * 4;
          if (pixels[i + 3]! < 130) continue;
          const own = rand(i);
          const from = phone ? { x: rand(i + 1) * w, y: -40 - rand(i + 2) * h * 0.7 } : { x: -60 - rand(i + 1) * w * 0.6, y: h * rand(i + 2) };
          // Few shades, so that most grains share the colour of the one before them.
          const rgb: Rgb = [pixels[i]! & 0xf8, pixels[i + 1]! & 0xf8, pixels[i + 2]! & 0xf8];
          const colour = css(rgb);
          const u = x / n - 0.5;
          const v = y / n - 0.5;
          for (const loose of own < LOOSE ? [false, true] : [false]) all.push({ ...from, vx: 0, vy: 0, u, v, ...outOf(u, v, own), rgb, colour, own, loose });
        }
      }
      all.sort((a, b) => (a.colour < b.colour ? -1 : 1));
    },

    paint(f: Frame) {
      const { g, w, h, s, dt, dark, at, pointer, reach, struck, bad, away, phone, still, wall } = f;
      const red = 0.85 * (1 - smooth(0.5, 1.2, bad));
      const glow = g.createRadialGradient(at.x, at.y, 0, at.x, at.y, at.r * 2.4);
      glow.addColorStop(0, css(mix(dark ? c2 : c3, RED, red), (dark ? 0.34 : 0.26) * (1 - smooth(0.4, 1, away))));
      glow.addColorStop(1, css(mix(c2, RED, red), 0));
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h);

      const ring = struck < 0.7 ? struck * at.r * 3.4 : -1;
      const burst = bad < BURST;
      const pull = burst ? 300 : 60 * Math.min(1, s / 1.4);
      const damp = Math.exp(-dt * (away ? 0.6 : burst ? 30 : 7));
      const wide = at.r * 0.42;
      const size = at.r * 2 * grow;
      let ink = "";
      for (const q of all) {
        const homeX = at.x + q.u * size;
        const homeY = at.y + q.v * size;
        // A loose grain travels along a slow stream that leaves the logo and comes back.
        const t = (s * (0.07 + q.own) + q.own * 90) % 1;
        const run = q.loose ? t * t * (phone ? Math.min(h * 0.3, wall - homeY) : Math.min(w * 0.34, wall - homeX)) : 0;
        const weave = q.loose ? Math.sin(t * (phone ? 9 : 7) + q.own * 99) * (phone ? 34 : 60) * t : 0;
        let toX = homeX + (phone ? weave : run);
        let toY = homeY + (phone ? run : weave);
        if (burst) {
          const outX = q.outX * at.r * reach;
          const outY = q.outY * at.r * reach;
          toX += phone ? outX : shortOf(outX, wall - toX);
          toY += phone ? shortOf(outY, wall - toY) : outY;
        }
        if (still) {
          q.x = toX;
          q.y = toY;
        } else if (q.loose && t < 0.02) {
          q.x = homeX;
          q.y = homeY;
        }
        if (away) {
          const wind = 2600 * (0.4 + ((q.own * 12) % 1)) * Math.min(1, away * 2.4);
          q.vx += ((phone ? 0 : wind) + Math.sin(q.y * 0.02 + s * 5) * 900) * dt;
          q.vy += ((phone ? wind : 0) + Math.cos(q.x * 0.02 + s * 4) * 900) * dt;
        } else {
          q.vx += (toX - q.x) * pull * dt;
          q.vy += (toY - q.y) * pull * dt;
        }
        if (pointer && !away) {
          const dx = q.x - pointer.x;
          const dy = q.y - pointer.y;
          const near = Math.hypot(dx, dy) || 1;
          if (near < wide) {
            const push = ((1 - near / wide) * 9000 * reach * dt) / near;
            q.vx += (dx - dy * 0.5) * push;
            q.vy += (dy + dx * 0.5) * push;
          }
        }
        if (ring >= 0) {
          const dx = q.x - at.x;
          const dy = q.y - at.y;
          const far = Math.hypot(dx, dy) || 1;
          const push = (Math.max(0, 1 - Math.abs(far - ring) / 34) * 5200 * dt) / far;
          q.vx += dx * push;
          q.vy += dy * push;
        }
        q.vx *= damp;
        q.vy *= damp;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (q.colour !== ink) {
          ink = q.colour;
          g.fillStyle = red ? css(mix(q.rgb, RED, red)) : ink;
        }
        g.globalAlpha = (q.loose ? 1 - t : 1) * (away ? 1 - smooth(0.35 + q.own * 0.3, 1.1, away) : 1);
        // A grain is a little larger than its cell, so the logo shows no grid.
        const side = (size / rows) * (q.loose ? 1.05 - t * 0.6 : 1.3);
        g.fillRect(q.x, q.y, side, side);
      }
      g.globalAlpha = 1;
    },
  };
}
