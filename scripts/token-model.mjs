// The core's glyphs, tokens and engines read into plain numbers and colours,
// so gen-flutter.mjs and gen-compose.mjs write Dart and Kotlin from one reading
// and cannot drift apart. Colours are eight hex digits, alpha first; lengths
// are pixels, one rem being 16; durations are milliseconds.
import { readdirSync, readFileSync } from "node:fs";
import { DEFAULT_LIGHT, DEFAULT_MOTION } from "../packages/core/src/appearance.ts";
import { glyphArt } from "../packages/core/src/glyphStyle.ts";
import { srgbOf } from "../packages/core/src/oklab.ts";

export * from "../packages/core/src/appearance.ts";
export { DEFAULT_GLYPHS, GLYPH_STYLES } from "../packages/core/src/glyphStyle.ts";

const core = new URL("../packages/core/", import.meta.url);
export const glyphs = JSON.parse(readFileSync(new URL("glyphs.json", core), "utf8"));
export const lines = new Map(JSON.parse(readFileSync(new URL("glyphs-line.json", core), "utf8")).map((g) => [g.name, g]));

/** The line group glyphArt writes, with the stroke the core draws it in, or null for a brand mark. */
export const lineArt = (g) => {
  const line = lines.get(g.name);
  if (!line) return null;
  const art = glyphArt(g, line);
  return { viewBox: art.viewBox, svg: art.svg.slice(art.svg.indexOf('<g class="glim-glyph-line"')) };
};
const lineBoxes = new Set(glyphs.map(lineArt).filter(Boolean).map((a) => a.viewBox));
if (lineBoxes.size !== 1) throw new Error(`the line drawings sit in ${lineBoxes.size} boxes; the native glyphs expect one`);
export const lineViewBox = [...lineBoxes][0];

const X = "org.glimstone";
const source = new URL("tokens/", core);
export const groups = Object.fromEntries(
  readdirSync(source)
    .filter((f) => f.endsWith(".tokens.json"))
    .map((f) => {
      const id = f.replace(".tokens.json", "");
      return [id, JSON.parse(readFileSync(new URL(f, source), "utf8"))[id]];
    }),
);
export const ext = (t) => t?.$extensions?.[X] ?? {};
export const tokensOf = (id) => Object.entries(groups[id]).filter(([k]) => !k.startsWith("$"));
export const token = (group, name) => {
  const t = groups[group]?.[name];
  if (!t) throw new Error(`{${group}.${name}} names no token`);
  return t;
};
export const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
export const num = (n) => String(Number(n));

// Where a mode takes over: the OLED ramp, a light level or a motion level. A
// well's deeper field steps are read on their own below, the shapes come from
// build-tokens.mjs, and the contrast step stays with the stylesheet.
function applies(mode, at) {
  if (mode.name === "oled") return at.side === "oled";
  const light = mode.selector.match(/data-light/);
  if (light) return mode.selector.includes(`data-light="${at.light}"`);
  if (/data-motion/.test(mode.selector)) return !/dir=/.test(mode.selector) && mode.selector.includes(`data-motion='${at.motion}'`);
  return false;
}

/** A token's value on one side of the theme, at one light and motion level. */
export function valueOf(group, name, at) {
  const t = token(group, name);
  const theme = ext(groups[group]).theme;
  const dark = at.side !== "light";
  let v = theme && dark ? (ext(t).dark ?? t.$value) : t.$value;
  for (const mode of ext(groups[group]).modes ?? []) {
    const mv = ext(t).modes?.[mode.name];
    if (mv === undefined || !applies(mode, at)) continue;
    v = mv !== null && typeof mv === "object" ? ((dark ? mv.dark : mv.light) ?? v) : mv;
  }
  return pickSide(String(v), at.side).replace(/\{([^.}]+)\.([^}]+)\}/g, (_, g, n) => valueOf(g, n, at));
}

/** The index of the parenthesis that closes the one at `open`. */
function closing(s, open) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "(") depth++;
    if (s[i] === ")" && --depth === 0) return i;
  }
  throw new Error(`unbalanced: ${s}`);
}

/** `s` split at the commas outside any parentheses. */
export function topLevel(s, by = ",") {
  const parts = [""];
  let depth = 0;
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === by && depth === 0) parts.push("");
    else parts[parts.length - 1] += ch;
  }
  return parts.map((p) => p.trim()).filter(Boolean);
}

function pickSide(s, side) {
  let at;
  while ((at = s.indexOf("light-dark(")) >= 0) {
    const open = at + "light-dark".length;
    const end = closing(s, open);
    const [light, dark] = topLevel(s.slice(open + 1, end));
    s = s.slice(0, at) + (side === "light" ? light : dark) + s.slice(end + 1);
  }
  return s;
}

const h2 = (n) => Math.round(n).toString(16).padStart(2, "0").toUpperCase();

/** A literal colour as eight hex digits, alpha first, or null for anything worked out at run time. */
export function colour(value) {
  const v = value.trim();
  if (v === "transparent") return "00000000";
  const hex = v.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (hex) return `${(hex[2] ?? "FF").toUpperCase()}${hex[1].toUpperCase()}`;
  const rgb = v.match(/^rgba?\(([^()]*)\)$/);
  if (rgb) {
    const [r, g, b, a = "1"] = rgb[1].split(/[\s,/]+/).filter(Boolean);
    return `${h2(Number(a) * 255)}${h2(r)}${h2(g)}${h2(b)}`;
  }
  const lch = v.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/);
  if (lch) {
    const [l, c, deg] = lch.slice(1, 4).map(Number);
    const rad = (deg * Math.PI) / 180;
    return `${h2(Number(lch[4] ?? 1) * 255)}${srgbOf([l, c * Math.cos(rad), c * Math.sin(rad)]).slice(1)}`;
  }
  return null;
}

export const length = (v) => {
  if (v === "0") return 0;
  const m = String(v).match(/^(-?[\d.]+)(rem|px)$/);
  if (!m) throw new Error(`not a length: ${v}`);
  return m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
};

/** A box-shadow list as layers, leaving out the ones that paint nothing. */
export function shadows(value) {
  if (value === "none") return [];
  return topLevel(value).flatMap((layer) => {
    const parts = topLevel(layer, " ");
    const inset = parts[0] === "inset";
    const rest = inset ? parts.slice(1) : parts;
    const lengths = [];
    while (rest.length && /^-?[\d.]+(px|rem)?$/.test(rest[0])) lengths.push(length(rest.shift()));
    const argb = colour(rest.join(" "));
    if (!argb) throw new Error(`cannot read the shadow colour in ${layer}`);
    if (argb.startsWith("00")) return [];
    const [dx = 0, dy = 0, blur = 0, spread = 0] = lengths;
    return [{ argb, dx, dy, blur, spread, inset }];
  });
}

// Fills in the positions a CSS list leaves out, spread evenly between the ones it gives.
function spread(at) {
  at[0] ??= 0;
  at[at.length - 1] ??= 1;
  for (let i = 1; i < at.length; i++) {
    if (at[i] !== null) continue;
    let j = i;
    while (at[j] === null) j++;
    for (let k = i; k < j; k++) at[k] = at[i - 1] + ((at[j] - at[i - 1]) * (k - i + 1)) / (j - i + 1);
  }
  return at;
}

/** A top-to-bottom linear-gradient() as its colours and stops, or null for none. */
export function gradient(value) {
  if (value === "none") return null;
  const m = value.match(/^linear-gradient\((.*)\)$/);
  const [direction, ...stops] = m ? topLevel(m[1]) : [];
  if (direction !== "to bottom") throw new Error(`cannot draw ${value}`);
  const colours = [];
  const at = [];
  for (const stop of stops) {
    const pos = stop.match(/\s([\d.]+)%$/);
    colours.push(colour(pos ? stop.slice(0, pos.index) : stop));
    at.push(pos ? Number(pos[1]) / 100 : null);
  }
  return { colours, stops: spread(at) };
}

/**
 * A CSS timing function: linear, ease, a cubic Bézier with its four numbers,
 * or the points of a linear() easing, each time followed by its value.
 */
export function curve(value) {
  if (value === "linear" || value === "ease") return { kind: value };
  const bezier = value.match(/^cubic-bezier\(([^)]*)\)$/);
  if (bezier) return { kind: "cubic", args: bezier[1].split(",").map(Number) };
  const points = value.match(/^linear\((.*)\)$/);
  if (!points) throw new Error(`cannot ease on ${value}`);
  const entries = topLevel(points[1]).map((e) => e.split(/\s+/));
  const at = spread(entries.map(([, p]) => (p === undefined ? null : Number(p.replace("%", "")) / 100)));
  return { kind: "points", points: entries.flatMap(([v], i) => [at[i], Number(v)]) };
}

export const duration = (v) => {
  const m = v.match(/^([\d.]+)(m?s)$/);
  if (!m) throw new Error(`not a duration: ${v}`);
  return m[2] === "s" ? Number(m[1]) * 1000 : Number(m[1]);
};

export const SIDES = ["light", "dark", "oled"];
const themeGroups = Object.keys(groups).filter((id) => ext(groups[id]).theme);
const plain = (side) => ({ side, light: DEFAULT_LIGHT, motion: DEFAULT_MOTION });

/**
 * Every theme colour in `fields` that tokens.css tints by the ground tone, with
 * each side either a stone step (lightness, share of the tone's chroma and
 * its cap) or a literal colour.
 */
export function stoneSteps(fields) {
  const STONE = /^oklch\(from \{tone\.tone\} ([\d.]+) calc\(min\(calc\(c \* ([\d.]+)\), ([\d.]+)\) \* \{tone\.tone-strength\}\) h\)$/;
  return themeGroups.flatMap((id) =>
    tokensOf(id)
      .filter(([name]) => fields.has(camel(name)))
      .map(([name]) => {
        const sides = SIDES.map((side) => {
          const t = token(id, name);
          let v = side === "light" ? t.$value : (ext(t).dark ?? t.$value);
          const oled = ext(t).modes?.oled;
          if (side === "oled" && oled !== undefined) v = typeof oled === "object" ? (oled.dark ?? v) : oled;
          const stone = String(v).match(STONE);
          if (stone) return { stone: stone.slice(1).map(Number) };
          if (String(v).includes("from {tone.tone}")) throw new Error(`${name} is tinted in a way the stone ramp cannot follow: ${v}`);
          return { argb: colour(valueOf(id, name, plain(side))) };
        });
        if (!sides.some((s) => s.stone)) return null;
        const odd = sides.findIndex((s) => !s.stone && !s.argb);
        if (odd >= 0) throw new Error(`${name} is neither a stone step nor a literal on ${SIDES[odd]}`);
        return { name: camel(name), sides, deprecated: !!ext(token(id, name)).dart?.deprecated };
      })
      .filter(Boolean),
  );
}

/** The hover's OKLab lightness on one ramp. */
export const hoverOn = (side) => {
  const HOVER = /^oklab\(from \{colour\.accent\} ([\d.]+) calc\(a \* \{hover-tint\.hover-chroma\}\) calc\(b \* \{hover-tint\.hover-chroma\}\)\)$/;
  const t = token("hover-tint", "hover");
  const oled = ext(t).modes?.oled?.dark;
  const v = side === "light" ? t.$value : side === "oled" && oled ? oled : ext(t).dark;
  const m = v.match(HOVER);
  if (!m) throw new Error(`cannot follow the hover ${v}`);
  return Number(m[1]);
};

/** The share of the accent's chroma the hover takes. */
export const hoverChroma = Number(token("hover-tint", "hover-chroma").$value);

/** The colours tokens.css mixes from a theme colour at run time, such as a state's wash, with its alpha on each ramp. */
export function mixes(fields) {
  const MIX = /^color-mix\(in srgb, \{(\w[\w-]*)\.([\w-]+)\} ([\d.]+)%, transparent\)$/;
  return themeGroups.flatMap((id) =>
    tokensOf(id).flatMap(([name, t]) => {
      if (fields.has(camel(name))) return [];
      const sides = ["light", "dark"].map((side) => String(side === "light" ? t.$value : (ext(t).dark ?? t.$value)).match(MIX));
      if (!sides[0] || !sides[1]) return [];
      const from = sides.map((m) => camel(m[2]));
      if (from[0] !== from[1] || !fields.has(from[0])) throw new Error(`${name} mixes a colour the theme does not carry`);
      const [light, dark] = sides.map((m) => Number(m[3]) / 100);
      return [{ name: camel(name), note: t.$description, from: from[0], light, dark }];
    }),
  );
}

/** The steps a well and a sub-card declare deeper. */
export const nested = tokensOf("field")
  .filter(([, t]) => ext(t).modes?.nested)
  .map(([name, t]) => {
    const { light, dark } = ext(t).modes.nested;
    return { name: `${camel(name)}Nested`, light: colour(light), dark: colour(dark) };
  });

/** A shadow token that does not follow the light, on the light and the dark ramp. */
export const sideShadows = (group, name) => ({ light: shadows(valueOf(group, name, plain("light"))), dark: shadows(valueOf(group, name, plain("dark"))) });

// What each light level draws, by the name the native packages give it.
export const LIGHTING = [
  ["raised", "light", "elevation-raised", "A card and what sticks to one."],
  ["control", "light", "elevation-control", "A lit control: the neutral button and the chosen segment."],
  ["tile", "light", "elevation-tile", "A tile at rest, round its wash."],
  ["accent", "light", "elevation-accent", "The accent button's own edge."],
  ["float", "elevation", "elevation-float", "A menu, a list, a bubble or a dragged row over a card."],
  ["modal", "elevation", "elevation-modal", "A window over its scrim."],
  ["notch", "elevation", "elevation-notch", "A card heading's notch, which lies flat on the card."],
];
export const SHEENS = [
  ["sheen", "light-sheen", "The accent button's light from above."],
  ["sheenOn", "light-sheen-on", "An on switch's light from above."],
];

/** What one light level draws on one side: a shadow list per LIGHTING field and a gradient per SHEENS field. */
export const lightingOf = (light, side) => {
  const at = { side, light, motion: DEFAULT_MOTION };
  return Object.fromEntries([
    ...LIGHTING.map(([field, group, name]) => [field, shadows(valueOf(group, name, at))]),
    ...SHEENS.map(([field, name]) => [field, gradient(valueOf("light", name, at))]),
  ]);
};

/** The motion engine's tokens: each a duration, a curve or a distance. */
export const motionTokens = tokensOf("motion").flatMap(([name, t]) => {
  const base = String(t.$value);
  const kind = /^[\d.]+m?s$/.test(base) ? "duration" : /^(linear|ease|cubic-bezier\(|linear\(|\{motion\.)/.test(base) ? "curve" : /-(travel|slide)$/.test(name) ? "distance" : null;
  return kind ? [{ name, field: camel(name.replace(/^(motion|glim)-/, "")), kind }] : [];
});

/** One motion token at one level: milliseconds, a curve as `curve` gives it, or pixels. */
export const motionValue = (tok, level) => {
  const v = valueOf("motion", tok.name, { side: "dark", light: DEFAULT_LIGHT, motion: level });
  return tok.kind === "duration" ? duration(v) : tok.kind === "curve" ? curve(v) : length(v);
};

/** The house face first, then the fallbacks an app ships for the scripts it does not draw. */
export const families = [...new Set(topLevel(valueOf("font", "font-sans", { side: "light" })).map((f) => f.replace(/"/g, "").replace(/ Variable$/, "")))].filter(
  (f) => !["system-ui", "-apple-system", "sans-serif"].includes(f),
);
/** The three weights by name, such as regular, and their numbers. */
export const weights = tokensOf("font")
  .filter(([name]) => name.startsWith("font-weight-"))
  .map(([name, t]) => [camel(name.replace("font-weight-", "")), Number(t.$value)]);
/** The tracking of each size by its token's camel name, in ems. */
export const trackings = tokensOf("font")
  .filter(([name]) => name.startsWith("tracking-"))
  .map(([name, t]) => {
    const m = String(t.$value).match(/^(-?[\d.]+)em$/);
    if (!m) throw new Error(`not an em: ${t.$value}`);
    return [camel(name), Number(m[1])];
  });

export const focusRingWidth = length(token("focus", "focus-ring-width").$value);

/** The gap a well or a sub-card keeps inside a card's corner. */
export const nestGap = (() => {
  const m = String(token("layout", "radius-nested").$value).match(/^max\(0px, calc\(\{shape\.radius-card\} - \{space\.([\w-]+)\}\)\)$/);
  if (!m) throw new Error("radius-nested is not the card's radius less a gap, which the native packages expect");
  return length(token("space", m[1]).$value);
})();

/** The factor tokens.css sets on the tint at one tone strength. */
export const toneFactor = (strength) => {
  const t = token("tone", "tone-strength");
  return Number(ext(t).modes?.[strength] ?? t.$value);
};

/** The motion tokens that are plain numbers or angles, such as how far a picture tilts as it lands, at one level each. */
export const motionNumbers = tokensOf("motion").flatMap(([name, t]) =>
  /^-?[\d.]+(deg)?$/.test(String(t.$value)) ? [{ name, field: camel(name.replace(/^(motion|glim)-/, "")) }] : [],
);
export const motionNumber = (tok, level) => Number(valueOf("motion", tok.name, { side: "dark", light: DEFAULT_LIGHT, motion: level }).replace(/deg$/, ""));

/**
 * The motion tokens tokens.css sets per level outside the engine's table, such
 * as how long a sheet slides: each a duration or a plain number, a percentage
 * as its fraction.
 */
export const layeredMotion = tokensOf("motion-layered").map(([name]) => {
  const at = (level) => valueOf("motion-layered", name, { side: "dark", light: DEFAULT_LIGHT, motion: level });
  const base = at(DEFAULT_MOTION);
  const kind = /^[\d.]+m?s$/.test(base) ? "duration" : "number";
  return { name, field: camel(name.replace(/^motion-/, "")), kind, at };
});
export const layeredValue = (tok, level) => {
  const v = tok.at(level);
  return tok.kind === "duration" ? duration(v) : v.endsWith("%") ? Number(v.slice(0, -1)) / 100 : Number(v);
};

/** The house pictures by name, from packages/core/art. */
export const art = readdirSync(new URL("art/", core))
  .filter((f) => f.endsWith(".svg"))
  .map((f) => ({ name: f.replace(/\.svg$/, ""), svg: readFileSync(new URL(`art/${f}`, core), "utf8") }));
