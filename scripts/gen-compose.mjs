// Writes the Compose package's glyphs and engines from the core, read through
// token-model.mjs as gen-flutter.mjs reads them, so Kotlin and Dart cannot
// drift. The colours of GlimColors come from scripts/build-tokens.mjs.
// `--check` fails when a checked-in Kotlin file is out of date instead of
// writing it.
//
// Run from the repository root: node scripts/gen-compose.mjs [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { timePickerText } from "../packages/core/src/timePicker.ts";
import * as m from "./token-model.mjs";

const { LIGHTING, SHEENS, SIDES, glyphs, num } = m;
const out = new URL("../packages/compose/glimstone/src/main/kotlin/io/github/junkerderprovinz/glimstone/", import.meta.url);
const assets = new URL("../packages/compose/glimstone/src/main/assets/glimstone/", import.meta.url);

const upper = (name) => name.charAt(0).toUpperCase() + name.slice(1);
const fl = (n) => `${num(n)}f`;
const color = (argb) => `Color(0x${argb})`;
const kdoc = (text, pad = "    ") => {
  if (!text) return "";
  const lines = text.split("\n\n")[0].replace(/\s+/g, " ").match(/.{1,72}(\s|$)/g).map((l) => l.trim());
  return lines.length === 1 ? `${pad}/** ${lines[0]} */\n` : `${pad}/**\n${lines.map((l) => `${pad} * ${l}`).join("\n")}\n${pad} */\n`;
};

// The same names as the Flutter set, so an app ports from one to the other
// word for word, with Kotlin's own keywords kept out as well.
const RESERVED = new Set([
  ...["new", "switch", "default", "in", "is", "return", "continue", "class", "import", "export", "case", "do", "else", "for", "if", "null", "true", "false", "this"],
  ...["var", "void", "with", "try", "throw", "super", "enum", "const", "final", "break", "assert", "catch", "extends", "finally", "rethrow", "while"],
  ...["as", "fun", "interface", "object", "package", "typealias", "typeof", "val", "when"],
]);
const glyphName = (name) => {
  const base = name.replace(/^Icon/, "");
  const n = base.charAt(0).toLowerCase() + base.slice(1);
  return RESERVED.has(n) ? `${n}Glyph` : n;
};

// Compose reads path data only, so every shape becomes a path. A part is its
// kind (N or E for a nonzero or even-odd fill, S for a stroke, F for a filled
// dot in a line drawing), the scale and offset of its group if it has one,
// then the path.
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]));
const n = (v) => Number(v ?? 0);
// An optimised path may write an arc's two flags without a space after them, as
// in "0 00-4.8", which Compose reads as one number. The arcs are written out.
const ARC = /\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*,?\s*([01])\s*,?\s*([01])\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/gy;
const spacedArcs = (d) =>
  d.replace(/([aA])([^a-df-zA-DF-Z]*)/g, (all, letter, args) => {
    const arcs = [...args.matchAll(ARC)];
    if (arcs.map((arc) => arc[0]).join("") !== args.trimEnd()) throw new Error(`cannot read the arc ${all}`);
    return letter + arcs.map((arc) => arc.slice(1).join(" ")).join(" ");
  });
function pathOf(tag, a) {
  if (tag === "path") return spacedArcs(a.d.replace(/\s+/g, " ").trim());
  if (tag === "line") return `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
  if (tag === "polyline" || tag === "polygon") {
    const p = a.points.trim().split(/[\s,]+/);
    const pairs = [];
    for (let i = 0; i < p.length; i += 2) pairs.push(`${p[i]} ${p[i + 1]}`);
    return `M${pairs.join("L")}${tag === "polygon" ? "Z" : ""}`;
  }
  if (tag === "circle" || tag === "ellipse") {
    const [cx, cy] = [n(a.cx), n(a.cy)];
    const [rx, ry] = tag === "circle" ? [n(a.r), n(a.r)] : [n(a.rx), n(a.ry)];
    return `M${num(cx - rx)} ${num(cy)}A${num(rx)} ${num(ry)} 0 1 0 ${num(cx + rx)} ${num(cy)}A${num(rx)} ${num(ry)} 0 1 0 ${num(cx - rx)} ${num(cy)}Z`;
  }
  if (tag === "rect") {
    const [x, y, w, h] = [n(a.x), n(a.y), n(a.width), n(a.height)];
    let rx = a.rx ?? a.ry;
    let ry = a.ry ?? a.rx;
    if (rx === undefined) return `M${num(x)} ${num(y)}H${num(x + w)}V${num(y + h)}H${num(x)}Z`;
    rx = Math.min(n(rx), w / 2);
    ry = Math.min(n(ry), h / 2);
    const arc = (dx, dy) => `A${num(rx)} ${num(ry)} 0 0 1 ${num(dx)} ${num(dy)}`;
    return (
      `M${num(x + rx)} ${num(y)}H${num(x + w - rx)}${arc(x + w, y + ry)}V${num(y + h - ry)}${arc(x + w - rx, y + h)}` +
      `H${num(x + rx)}${arc(x, y + h - ry)}V${num(y + ry)}${arc(x + rx, y)}Z`
    );
  }
  throw new Error(`a glyph draws a <${tag}>, which the Compose glyphs cannot follow`);
}
function parts(svg, line) {
  const groups = [];
  const found = [];
  for (const [, close, tag, rest] of svg.matchAll(/<(\/?)(\w+)([^>]*?)\/?>/g)) {
    if (tag === "g") {
      if (close) groups.pop();
      else {
        const t = attrs(rest).transform;
        const mx = t?.match(/^matrix\(([^)]*)\)$/)?.[1].split(/[\s,]+/).map(Number);
        if (t && (!mx || mx[1] !== 0 || mx[2] !== 0)) throw new Error(`a glyph group turns by ${t}, which the Compose glyphs cannot follow`);
        groups.push(mx ? [mx[0], mx[3], mx[4], mx[5]] : null);
      }
      continue;
    }
    if (close) continue;
    const a = attrs(rest);
    const kind = line ? (a.fill === "currentColor" ? "F" : "S") : a["fill-rule"] === "evenodd" ? "E" : "N";
    const at = groups.filter(Boolean);
    if (at.length > 1) throw new Error("a glyph nests two transformed groups, which the Compose glyphs cannot follow");
    found.push(`${kind}${at.length ? at[0].map(num).join(" ") : ""};${pathOf(tag, a)}`);
  }
  return found.join("|");
}

const glyphKt = `// Generated by scripts/gen-compose.mjs from packages/core/glyphs.json and
// glyphs-line.json. Edit the assortment there and run the script; a change here
// is overwritten.

package io.github.junkerderprovinz.glimstone

/** The box every line drawing sits in. */
internal const val GLIM_LINE_VIEW_BOX = "${m.lineViewBox}"

/**
 * The assortment, by meaning. An app maps its own label keys onto these, as
 * glyphs.md in the core describes.
 */
object GlimGlyphs {
${glyphs
  .map((g) => {
    const line = m.lineArt(g);
    return `${kdoc(g.means)}    val ${glyphName(g.name)} = GlimGlyphData("${g.name}", "${g.viewBox}", "${parts(g.svg, false)}"${line ? `, line = "${parts(line.svg, true)}"` : ""})`;
  })
  .join("\n")}

    /** Every glyph by its name in glyphs.json, such as \`IconSave\`. */
    val byName: Map<String, GlimGlyphData> = listOf(
${glyphs.map((g) => `        ${glyphName(g.name)},`).join("\n")}
    ).associateBy { it.name }
}
`;

const shadowList = (layers) =>
  layers.length
    ? `listOf(${layers
        .map((l) => {
          const args = [color(l.argb)];
          if (l.dx) args.push(`dx = ${fl(l.dx)}`);
          if (l.dy) args.push(`dy = ${fl(l.dy)}`);
          if (l.blur) args.push(`blur = ${fl(l.blur)}`);
          if (l.spread) args.push(`spread = ${fl(l.spread)}`);
          if (l.inset) args.push("inset = true");
          return `GlimShadow(${args.join(", ")})`;
        })
        .join(", ")})`
    : "emptyList()";
const brush = (g) => (g ? `Brush.verticalGradient(${g.colours.map((c, i) => `${fl(g.stops[i])} to ${color(c)}`).join(", ")})` : "null");
const easing = (c) =>
  c.kind === "linear"
    ? "LinearEasing"
    : c.kind === "ease"
      ? "CubicBezierEasing(0.25f, 0.1f, 0.25f, 1f)"
      : c.kind === "cubic"
        ? `CubicBezierEasing(${c.args.map(fl).join(", ")})`
        : `GlimLinearEasing(${c.points.map(fl).join(", ")})`;
const KINDS = { duration: "Int", curve: "Easing", distance: "Dp" };
const motionValue = (tok, level) => {
  const v = m.motionValue(tok, level);
  return tok.kind === "duration" ? num(v) : tok.kind === "curve" ? easing(v) : `${num(v)}.dp`;
};

const tokensKt = readFileSync(new URL("Tokens.g.kt", out), "utf8");
const fields = new Set([...tokensKt.matchAll(/^ {4}val (\w+): Color,/gm)].map((x) => x[1]));
const stoneSteps = m.stoneSteps(fields);
const lighting = (light, side) => {
  const lit = m.lightingOf(light, side);
  return `GlimLighting(\n${[
    ...LIGHTING.map(([field]) => `            ${field} = ${shadowList(lit[field])},`),
    ...SHEENS.map(([field]) => `            ${field} = ${brush(lit[field])},`),
  ].join("\n")}\n        )`;
};
const sideShadow = (group, name, field, note) => {
  const { light, dark } = m.sideShadows(group, name);
  const [l, d] = [shadowList(light), shadowList(dark)];
  const id = upper(field);
  return l === d
    ? `private val ${id} = ${l}\n\n${kdoc(note, "")}val GlimColors.${field}: List<GlimShadow> get() = ${id}`
    : `private val ${id}Light = ${l}\nprivate val ${id}Dark = ${d}\n\n${kdoc(note, "")}val GlimColors.${field}: List<GlimShadow> get() = if (isLight) ${id}Light else ${id}Dark`;
};
const enumOf = (values) => values.map(upper).join(", ");

const enginesKt = `// Generated by scripts/gen-compose.mjs from packages/core/tokens and the core's
// engines. Edit the source and run the script; a change here is overwritten.

package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Easing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** The ramp a theme stands on, with the hover's OKLab lightness on it. */
enum class GlimRamp(val hover: Float) {
${SIDES.map((s) => `    ${upper(s)}(hover = ${fl(m.hoverOn(s))})`).join(",\n")},
}

/** The share of the accent's chroma the hover takes. */
internal const val HOVER_CHROMA = ${fl(m.hoverChroma)}

/**
 * This theme's stone worked out on [tone] at [strength], as the browser does
 * for the relative oklch() of each step.
 */
fun GlimColors.stoneOn(tone: Color, strength: Float = 1f): GlimColors = when (ramp) {
${SIDES.map(
  (side, i) =>
    `    GlimRamp.${upper(side)} -> copy(\n${stoneSteps
      .map((s) => {
        const v = s.sides[i];
        return `        ${s.name} = ${v.stone ? `glimStone(tone, ${v.stone.map(fl).join(", ")}, strength)` : color(v.argb)},`;
      })
      .join("\n")}\n    )`,
).join("\n")}
}

val GlimColors.isLight: Boolean get() = ramp == GlimRamp.Light

${m
  .mixes(fields)
  .map((x) => `${kdoc(x.note, "")}val GlimColors.${x.name}: Color get() = ${x.from}.copy(alpha = ${x.light === x.dark ? fl(x.light) : `if (isLight) ${fl(x.light)} else ${fl(x.dark)}`})`)
  .join("\n\n")}

${m.nested.map((x) => `/** A well's or a sub-card's deeper step. */\nval GlimColors.${x.name}: Color get() = if (isLight) ${color(x.light)} else ${color(x.dark)}`).join("\n\n")}

${sideShadow("field", "field-sink", "fieldSink", m.token("field", "field-sink").$description)}

${sideShadow("colour", "toggle-knob-shadow", "toggleKnobShadow", "The switch knob's shadow.")}

/**
 * How light falls on the stone, as \`Light\` in the core. Stone is glow with a
 * grain over the page, a level no picker offers.
 */
enum class GlimLight(val light: GlimLighting, val dark: GlimLighting) {
${m.LIGHT_STORED.map((l) => `    ${upper(l)}(\n        light = ${lighting(l, "light")},\n        dark = ${lighting(l, "dark")},\n    )`).join(",\n")};

    fun on(dark: Boolean): GlimLighting = if (dark) this.dark else light

    companion object {
        /** The levels a picker shows. */
        val offered = listOf(${enumOf(m.LIGHT_LEVELS)})
        val Default = ${upper(m.DEFAULT_LIGHT)}
    }
}

/** What one light level draws on one ramp. */
@Immutable
data class GlimLighting(
${LIGHTING.map(([field, , , note]) => `    /** ${note} */\n    val ${field}: List<GlimShadow>,`).join("\n")}
${SHEENS.map(([field, , note]) => `    /** ${note} */\n    val ${field}: Brush?,`).join("\n")}
)

/**
 * The motion engine's levels, as \`Motion\` in the core. Each is the same
 * animation with other numbers, and storm is the hidden one. Durations are in
 * milliseconds and angles in degrees.
 */
enum class GlimMotion(
${m.motionTokens.map((tok) => `    val ${tok.field}: ${KINDS[tok.kind]},`).join("\n")}
${m.motionNumbers.map((tok) => `    val ${tok.field}: Float,`).join("\n")}
${m.layeredMotion.map((tok) => `    val ${tok.field}: ${tok.kind === "duration" ? "Int" : "Float"},`).join("\n")}
) {
${m.MOTION_STORED.map(
  (level) =>
    `    ${upper(level)}(\n${[
      ...m.motionTokens.map((tok) => `        ${tok.field} = ${motionValue(tok, level)},`),
      ...m.motionNumbers.map((tok) => `        ${tok.field} = ${fl(m.motionNumber(tok, level))},`),
      ...m.layeredMotion.map((tok) => `        ${tok.field} = ${tok.kind === "duration" ? m.layeredValue(tok, level) : fl(m.layeredValue(tok, level))},`),
    ].join("\n")}\n    )`,
).join(",\n")};

    companion object {
        /** The levels a picker shows. */
        val offered = listOf(${enumOf(m.MOTION_LEVELS)})
        val Default = ${upper(m.DEFAULT_MOTION)}
    }
}

/** How the glyphs are drawn, as \`GlyphStyle\` in the core. */
enum class GlimGlyphStyle {
    ${enumOf(m.GLYPH_STYLES)};

    companion object {
        val Default = ${upper(m.DEFAULT_GLYPHS)}
    }
}

/**
 * Whether what lies on a card is drawn as surfaces of its own, as \`Layout\` in
 * the core: with cards a group is a filled inset under a badge, without them it
 * lies on its card.
 */
enum class GlimLayout {
    ${enumOf(m.LAYOUTS)};

    companion object {
        val Default = ${upper(m.DEFAULT_LAYOUT)}
    }
}

/**
 * How far the stone leans toward the ground tone, as \`ToneStrength\` in the
 * core, with the factor tokens.css sets on its tint.
 */
enum class GlimToneStrength(val factor: Float) {
    ${m.TONE_STRENGTHS.map((s) => `${upper(s)}(${fl(m.toneFactor(s))})`).join(", ")};

    companion object {
        val Default = ${upper(m.DEFAULT_TONE_STRENGTH)}
    }
}

/**
 * The house type: the face this package ships, the fallbacks an app ships for
 * the scripts it does not draw, three weights and a tracking per size.
 */
object GlimType {
    const val FAMILY = "${m.families[0]}"
    val fallback = listOf(${m.families.slice(1).map((f) => `"${f}"`).join(", ")})

${m.weights.map(([name, w]) => `    val ${name} = FontWeight(${w})`).join("\n")}

    /** The tracking of each size, in ems. */
${m.trackings.map(([name, em]) => `    const val ${name.replace(/([A-Z])/g, "_$1").toUpperCase()} = ${fl(em)}`).join("\n")}
}

/** The width of the focus ring. */
val GlimFocusRingWidth: Dp = ${num(m.focusRingWidth)}.dp

/**
 * The corner a well or a sub-card takes inside a card, so the two curves run
 * side by side.
 */
val GlimShape.nested: Float get() = if (card > ${fl(m.nestGap)}) card - ${fl(m.nestGap)} else 0f
`;

// The house pictures as a tree of groups and shapes. Classes give a shape its
// colour role and a part its layer and motion; fill, stroke and the layer
// inherit down the tree as in CSS. The travel picture and the seal ride on
// motion of their own, which only the web draws.
const ART_SKIPPED = new Set(["flow", "seal"]);
const ROLES = { accent: "Accent", "accent-shade": "AccentShade", stone: "Stone", "stone-shade": "StoneShade", deep: "Deep", detail: "Detail", cut: "Cut", ok: "Ok", "ok-shade": "OkShade", warn: "Warn", fail: "Fail" };
// The beat a glint waits, in art durations, by the place of its part among
// the picture's children.
const TWINKLE_BEATS = { 2: 1.1, 3: 2.3, 4: 3.1 };
const MOTIONS = ["pop", "idle", "idle-x", "twinkle", "orbit", "turn", "draw", "burst"];

function tree(svg) {
  const root = { tag: "root", a: {}, children: [] };
  const stack = [root];
  for (const [, close, tag, rest, self] of svg.matchAll(/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g)) {
    if (close) {
      stack.pop();
      continue;
    }
    const node = { tag, a: attrs(rest), children: [] };
    stack[stack.length - 1].children.push(node);
    if (!self) stack.push(node);
  }
  return root.children[0];
}

const matrixOf = (t) => {
  let mx = [1, 0, 0, 1, 0, 0];
  const mul = (b) => {
    const [a0, a1, a2, a3, a4, a5] = mx;
    mx = [a0 * b[0] + a2 * b[1], a1 * b[0] + a3 * b[1], a0 * b[2] + a2 * b[3], a1 * b[2] + a3 * b[3], a0 * b[4] + a2 * b[5] + a4, a1 * b[4] + a3 * b[5] + a5];
  };
  for (const [, op, args] of t.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = args.split(/[\s,]+/).filter(Boolean).map(Number);
    if (op === "translate") mul([1, 0, 0, 1, v[0], v[1] ?? 0]);
    else if (op === "scale") mul([v[0], 0, 0, v[1] ?? v[0], 0, 0]);
    else if (op === "rotate") {
      const r = (v[0] * Math.PI) / 180;
      const [cx = 0, cy = 0] = v.slice(1);
      mul([1, 0, 0, 1, cx, cy]);
      mul([Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
      mul([1, 0, 0, 1, -cx, -cy]);
    } else throw new Error(`a picture transforms by ${op}, which the Compose pictures cannot follow`);
  }
  return mx.map((x) => Number(x.toFixed(5)));
};

const paintOf = (a, kind, inherited) => {
  for (const c of (a.class ?? "").split(/\s+/)) {
    const m = c.match(new RegExp(`^glim-art-${kind}-(.+)$`));
    if (m) {
      if (!ROLES[m[1]]) throw new Error(`no colour role ${c}`);
      return `ArtPaint.${ROLES[m[1]]}`;
    }
  }
  const v = a[kind];
  if (v === undefined) return inherited;
  if (v === "none") return "null";
  if (v === "currentColor") return "ArtPaint.Current";
  throw new Error(`a picture paints ${kind}="${v}", which the Compose pictures cannot follow`);
};

function artKt(pic) {
  const svgNode = tree(pic.svg);
  const [x, y, w, h] = svgNode.a.viewBox.split(/\s+/).map(Number);
  const clips = new Map();
  const walkDefs = (n) => {
    for (const c of n.children) {
      if (c.tag === "clipPath") {
        if (c.a.clipPathUnits === "objectBoundingBox") throw new Error(`${pic.name} clips in its object's box`);
        clips.set(c.a.id, c.children.map((s) => pathOf(s.tag, s.a)).join(" "));
      } else if (c.tag === "defs") walkDefs(c);
    }
  };
  walkDefs(svgNode);
  const node = (n, inh, index, parentPart) => {
    if (n.tag === "defs" || n.tag === "clipPath" || n.tag === "title" || n.tag === "desc") return null;
    const classes = (n.a.class ?? "").split(/\s+/);
    const layer = classes.map((c) => c.match(/^glim-art-l(\d)$/)?.[1]).find(Boolean) ?? inh.layer;
    const motion = MOTIONS.filter((mo) => classes.includes(`glim-art-${mo}`)).map((mo) => `ArtMotion.${mo === "idle-x" ? "IDLE_X" : mo.toUpperCase()}`);
    const next = {
      layer,
      fill: paintOf(n.a, "fill", inh.fill),
      stroke: paintOf(n.a, "stroke", inh.stroke),
      width: n.a["stroke-width"] ?? inh.width,
      cap: n.a["stroke-linecap"] ?? inh.cap,
      join: n.a["stroke-linejoin"] ?? inh.join,
    };
    const part = n.a["data-part"] !== undefined ? index + 1 : 0;
    const args = [];
    if (n.tag !== "g") {
      if (next.fill === undefined) throw new Error(`${pic.name} leaves a ${n.tag} to the default black fill`);
      args.push(`"${pathOf(n.tag, n.a)}"`);
      if (next.fill !== "null") args.push(`fill = ${next.fill}`);
      if (next.stroke !== "null") {
        args.push(`stroke = ${next.stroke}`, `width = ${fl(Number(next.width ?? 1))}`);
        if (next.cap === "round") args.push("roundCap = true");
        if (next.join === "round") args.push("roundJoin = true");
      }
      if (n.a["fill-rule"] === "evenodd") args.push("evenOdd = true");
    }
    if (part) args.push(`part = ${part}`);
    if (layer !== "0") args.push(`layer = ${layer}`);
    if (motion.length) args.push(`motion = ${motion.join(" or ")}`);
    if (classes.includes("glim-art-twinkle") && TWINKLE_BEATS[parentPart]) args.push(`beat = ${fl(TWINKLE_BEATS[parentPart])}`);
    const clip = n.a["clip-path"]?.match(/^url\(#(.+)\)$/)?.[1];
    if (clip) args.push(`clip = "${clips.get(clip)}"`);
    if (n.a.transform) args.push(`matrix = floatArrayOf(${matrixOf(n.a.transform).map(fl).join(", ")})`);
    if (n.tag !== "g") return `ArtShape(${args.join(", ")})`;
    const kids = n.children.map((c, i) => node(c, next, i, part)).filter(Boolean);
    return `ArtGroup(listOf(\n${kids.map((k) => k.replace(/^/gm, "    ")).join(",\n")},\n)${args.length ? `, ${args.join(", ")}` : ""})`;
  };
  const top = {
    layer: "0",
    fill: paintOf(svgNode.a, "fill", undefined),
    stroke: paintOf(svgNode.a, "stroke", "null"),
    width: svgNode.a["stroke-width"],
    cap: svgNode.a["stroke-linecap"],
    join: svgNode.a["stroke-linejoin"],
  };
  const kids = svgNode.children.map((c, i) => node(c, top, i, 0)).filter(Boolean);
  const scene = (svgNode.a.class ?? "").split(/\s+/).includes("glim-art-scene");
  return `    val ${camelCase(pic.name)}: GlimArtData by lazy {\n        GlimArtData("${pic.name}", floatArrayOf(${[x, y, w, h].map(fl).join(", ")}), scene = ${scene}, listOf(\n${kids.map((k) => k.replace(/^/gm, "            ")).join(",\n")},\n        ))\n    }`;
}
const camelCase = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const pictures = m.art.filter((p) => !ART_SKIPPED.has(p.name));

const artKtFile = `// Generated by scripts/gen-compose.mjs from packages/core/art. Draw in
// scripts/art and run the script; a change here is overwritten.

package io.github.junkerderprovinz.glimstone

/** The house pictures, by their names in packages/core/art. */
object GlimPictures {
${pictures.map(artKt).join("\n\n")}

    /** Every picture by its file name, such as \`empty-backups\`. */
    val byName: Map<String, GlimArtData> by lazy {
        listOf(
${pictures.map((p) => `            ${camelCase(p.name)},`).join("\n")}
        ).associateBy { it.name }
    }
}
`;

// The storage providers' marks, from the module the web packages read. Each
// drawing ships as an asset and is read at run time, since a mark brings
// gradients, masks and styles a vector of its own could not carry.
const markSource = readFileSync(new URL("../packages/core/src/storageMarks.ts", import.meta.url), "utf8");
const marks = [...markSource.matchAll(/\/\*\* (.*?) \*\/\nconst (\w+): TileMark = \{\n  svg: '(.*?)',\n  tile: '(#[0-9a-f]{6})',\n  ink: '(#[0-9a-f]{6})',\n(?:  hover: '(.*?)',\n)?\};/g)].map(
  ([, note, name, svg, tile, ink, hover]) => ({ note, name, svg, tile, ink, hover }),
);
if (marks.length !== (markSource.match(/: TileMark = \{/g) ?? []).length) throw new Error("a storage mark has a shape gen-compose cannot read");
const argb = (hex) => `Color(0xFF${hex.slice(1).toUpperCase()})`;
const marksKt = `// Generated by scripts/gen-compose.mjs from packages/core/src/storageMarks.ts.
// Edit packages/core/storage-marks and run the generators; a change here is overwritten.
//
// Every mark is a trademark of its owner, used only to name the provider it
// refers to, on a tile that picks exactly that provider, reproduced unmodified
// apart from its colour, with no claim of endorsement by or affiliation with
// any of them. packages/core/storage-marks/README.md records where each came from.

package io.github.junkerderprovinz.glimstone

import androidx.compose.ui.graphics.Color

/** The storage providers' marks, by the names of the web's STORAGE_MARKS. */
object GlimStorageMarks {
${marks
  .map(
    (k) =>
      `    /** ${k.note} */\n    val ${k.name} = GlimBrandMark("${k.name}", tile = ${argb(k.tile)}, ink = ${argb(k.ink)}${k.hover ? ", litDrawing = true" : ""})`,
  )
  .join("\n\n")}

    /** Every mark by its name, such as \`nextcloud\`. */
    val byName: Map<String, GlimBrandMark> by lazy {
        listOf(
${marks.map((k) => `            ${k.name},`).join("\n")}
        ).associateBy { it.name }
    }
}
`;

// Buy Me a Coffee's own button artwork, whose lettering stands for the name.
// Its colours come from the stylesheet on the web, so they are written in.
const { COFFEE_BUTTON_SVG } = await import("../packages/core/src/appMarks.ts");
const themeColor = (name) => [...tokensKt.matchAll(new RegExp(`^ {12}${name} = Color\\(0xFF([0-9A-F]{6})\\)`, "gm"))].map((x) => `#${x[1]}`);
const lightDark = (name) => {
  const [dark, , light] = themeColor(name);
  return `var(--mark-ink, light-dark(${light}, ${dark}))`;
};
const coffee = COFFEE_BUTTON_SVG.replaceAll("var(--mark-ink, var(--brand-coffee))", lightDark("brandCoffee")).replaceAll("currentColor", lightDark("stoneText"));
const markLicences = ["LICENSE-apache-2.0.txt", "LICENSE-cc-by-4.0.txt"].map((f) => [
  `storage-marks/${f}`,
  readFileSync(new URL(`../packages/core/storage-marks/${f}`, import.meta.url), "utf8"),
]);
const markAssets = [
  ...marks.flatMap((k) => [[`storage-marks/${k.name}.svg`, k.svg], ...(k.hover ? [[`storage-marks/${k.name}-lit.svg`, k.hover]] : [])]),
  ...markLicences,
  ["app-marks/coffee.svg", coffee],
];

// The words a component says itself, in every language of the core's
// componentLocales, so the questions match the web's word for word.
const localeDir = new URL("../packages/core/src/componentLocales/", import.meta.url);
const languages = readdirSync(localeDir).filter((f) => /^[a-z]{2}\.ts$/.test(f)).map((f) => f.slice(0, 2)).sort();
const words = await Promise.all(languages.map(async (code) => [code, (await import(new URL(`${code}.ts`, localeDir)))[code]]));
const kt = (text) => JSON.stringify(text).replace(/\$/g, "\\$");
const wordsKt = `// Generated by scripts/gen-compose.mjs from packages/core/src/componentLocales.
// Edit the words there and run the script again.
package io.github.junkerderprovinz.glimstone

internal val glimWordsByLanguage: Map<String, GlimWords> = mapOf(
${words.map(([code, w]) => {
  const c = w.confirmButton;
  const t = w.tour;
  const time = timePickerText(w);
  const scene = w.signInScene;
  return `    "${code}" to GlimWords(
        "${code}",
        GlimConfirmText(${[c.delete, c.remove, c.overwrite, c.wipe, c.armed].map(kt).join(", ")}),
        GlimTourText(${[t.back, t.next, t.close, t.skip, t.progress, code].map(kt).join(", ")}),
        GlimTimeText(${[time.hour, time.minute, time.cancel, time.apply].map(kt).join(", ")}),
        GlimSignInSceneText(${[scene.label, scene.plain, scene.paper, scene.grains, scene.glass].map(kt).join(", ")}),
    ),`;
}).join("\n")}
)
`;

const files = [
  ["Words.g.kt", wordsKt],
  ["StorageMarks.g.kt", marksKt],
  ["Pictures.g.kt", artKtFile],
  ["Glyphs.g.kt", glyphKt],
  ["Engines.g.kt", enginesKt],
];
const outputs = [...files.map(([name, text]) => [new URL(name, out), text]), ...markAssets.map(([name, text]) => [new URL(name, assets), text])];
const shipped = new Set(markAssets.map(([name]) => name.split("/")[1]));
const strays = existsSync(new URL("storage-marks/", assets))
  ? readdirSync(new URL("storage-marks/", assets)).filter((f) => !shipped.has(f)).map((f) => new URL(`storage-marks/${f}`, assets))
  : [];
if (process.argv.includes("--check")) {
  const stale = outputs.filter(([url, text]) => {
    try {
      return readFileSync(url, "utf8") !== text;
    } catch {
      return true;
    }
  }).map(([url]) => [url.pathname.split("/").pop()]);
  stale.push(...strays.map((url) => [url.pathname.split("/").pop()]));
  if (stale.length) {
    console.error(`out of date: ${stale.map(([name]) => name).join(", ")}; run node scripts/gen-compose.mjs`);
    process.exit(1);
  }
} else {
  for (const dir of ["storage-marks/", "app-marks/"]) mkdirSync(new URL(dir, assets), { recursive: true });
  for (const [url, text] of outputs) writeFileSync(url, text);
  for (const url of strays) rmSync(url);
}
console.log(`${glyphs.length} glyphs, ${stoneSteps.length} stone steps, ${m.motionTokens.length} motion tokens, ${pictures.length} pictures, ${marks.length} storage marks, ${words.length} languages`);
