// Builds every file the tokens reach from their one source, the DTCG files in
// packages/core/tokens: the token blocks of tokens.css, the @theme block of
// tailwind-theme.css, the Flutter package's tokens.g.dart, the React Native
// tokens in the core's src/tokens.ts and the Figma variables. --check writes
// nothing and fails when a file is out of date.
//
// A source file is one group of tokens and one CSS block. Its extensions name
// the selector, and the modes that write the same tokens again under another
// selector or media query: a shape, a density, OLED, the contrast step. A
// mode's `also` lists further selectors that ask for the same values, each a
// block of its own right after the mode's. In a group marked theme, a token's
// $value is the light ramp's and its dark value sits beside it, written out as
// one light-dark(). A group marked aliases holds deprecated names, each a
// reference to the token that replaced it.
//
// Run from the repository root: node scripts/build-tokens.mjs [--check]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import StyleDictionary from "style-dictionary";
import { oklabOf, srgbOf } from "../packages/core/src/oklab.ts";

const repo = new URL("../", import.meta.url);
const source = new URL("packages/core/tokens/", repo);
const X = "org.glimstone";

// The groups in the order their blocks stand in tokens.css, by marked region.
// An entry such as @contrast is where the groups' shared mode of that name
// stands, as one block.
const REGIONS = {
  main: ["shape", "layout", "space", "density", "light", "elevation", "focus", "tone", "colour", "field", "chart", "@contrast", "hover", "hover-tint", "font"],
  motion: ["direction", "motion"],
  drag: ["drag"],
  buttons: ["button"],
  window: ["window"],
  waiting: ["motion-layered", "glow"],
};
const ORDER = Object.values(REGIONS).flat().filter((id) => !id.startsWith("@"));

const files = readdirSync(source).filter((f) => f.endsWith(".tokens.json"));
const unplaced = files.map((f) => f.replace(".tokens.json", "")).filter((id) => !ORDER.includes(id));
if (unplaced.length) throw new Error(`no region for ${unplaced.join(", ")}; add it to REGIONS`);

const groups = Object.fromEntries(ORDER.map((id) => [id, JSON.parse(readFileSync(new URL(`${id}.tokens.json`, source), "utf8"))[id]]));
const meta = (id) => groups[id].$extensions?.[X] ?? {};
const ext = (t) => t.$extensions?.[X] ?? {};
const tokensOf = (id) => Object.entries(groups[id]).filter(([k]) => !k.startsWith("$"));

// A reference is {group.name}; in CSS it is the token's custom property.
const css = (v) =>
  String(v).replace(/\{([^.}]+)\.([^}]+)\}/g, (_, group, name) => {
    if (!groups[group]?.[name]) throw new Error(`{${group}.${name}} names no token`);
    return `var(--${name})`;
  });
const lightDark = (light, dark) => (dark === undefined ? css(light) : `light-dark(${css(light)}, ${css(dark)})`);
const sidesOf = (t) => ({ light: t.$value, dark: ext(t).dark ?? t.$value });

/** What a token says under a mode: a light and a dark side in a theme group, else one value. */
function modeValue(theme, t, v) {
  if (theme && v !== null && typeof v === "object") {
    const base = sidesOf(t);
    return lightDark(v.light ?? base.light, v.dark ?? base.dark);
  }
  return css(v);
}

/** A block comment wrapped to fit in `width` columns, paragraphs kept apart. */
function comment(text, width) {
  const lines = [];
  text.split("\n\n").forEach((para, i) => {
    if (i) lines.push("");
    let line = "";
    for (const word of para.split(" ")) {
      if (line && line.length + 1 + word.length > width - 3) {
        lines.push(line);
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  });
  return lines.map((l, i) => (i === 0 ? `/* ${l}` : l ? `   ${l}` : "")).join("\n") + " */";
}

const indent = (text, by) => text.split("\n").map((l) => (l ? by + l : l)).join("\n");

/** A rule, inside its media query and its cascade layer where it has them. */
function rule(selector, body, media, layer) {
  let out = `${selector} {\n${indent(body, "  ")}\n}`;
  if (media) out = `@media ${media} {\n${indent(out, "  ")}\n}`;
  if (layer) out = `@layer ${layer} {\n${indent(out, "  ")}\n}`;
  return out;
}

function declarations(entries, width) {
  return entries
    .map(({ name, value, note, trailing }, i) => {
      const line = trailing ? `--${name}: ${value}; /* ${trailing} */` : `--${name}: ${value};`;
      return note ? `${i ? "\n" : ""}${comment(note, width)}\n${line}` : line;
    })
    .join("\n");
}

function groupCss(id) {
  const m = meta(id);
  const parts = [];
  const base = tokensOf(id)
    .filter(([, t]) => ext(t).base !== false)
    .map(([name, t]) => ({
      name,
      value: m.theme ? lightDark(t.$value, ext(t).dark) : css(t.$value),
      note: t.$description,
      trailing: ext(t).note,
    }));
  const head = groups[id].$description ? `${comment(groups[id].$description, 80)}\n` : "";
  parts.push(head + rule(m.selector, declarations(base, 78), m.media, m.layer));
  for (const mode of (m.modes ?? []).filter((mode) => !mode.shared)) parts.push(modeCss(mode, modeEntries(id, mode.name)));
  return parts.join("\n\n");
}

/** A mode's block, then one block for each selector in its `also`. */
function modeCss(mode, entries) {
  return [mode, ...(mode.also ?? [])]
    .map((at) => {
      const note = at.$description ? `${comment(at.$description, 80)}\n` : "";
      return note + rule(at.selector, declarations(entries, 76), at.media, at.layer);
    })
    .join("\n\n");
}

const modeEntries = (id, name) =>
  tokensOf(id)
    .filter(([, t]) => ext(t).modes && name in ext(t).modes)
    .map(([token, t]) => ({ name: token, value: modeValue(meta(id).theme, t, ext(t).modes[name]), note: ext(t).modeNotes?.[name] }));

/** One block for a mode several groups share, such as the contrast step. */
function sharedCss(name) {
  const users = ORDER.flatMap((id) => (meta(id).modes ?? []).filter((mode) => mode.shared && mode.name === name).map((mode) => ({ id, mode })));
  const { mode } = users.find((u) => u.mode.$description) ?? users[0];
  const differ = users.find((u) => u.mode.selector !== mode.selector || u.mode.media !== mode.media);
  if (differ) throw new Error(`the shared mode ${name} has another selector in ${differ.id}`);
  return modeCss(mode, users.flatMap((u) => modeEntries(u.id, name)));
}

// The token a deprecated alias stands for, as {group.name}, or nothing.
const aliasOf = (id, t) => (meta(id).aliases && /^\{[^.}]+\.[^}]+\}$/.test(t.$value) ? t.$value : null);

// The @theme block: every token with a Tailwind name, in source order. An
// alias's Tailwind name maps onto the token it stands for, so an old utility
// never reads through a deprecated property.
function tailwindTheme() {
  const lines = [];
  let last;
  for (const id of ORDER) {
    for (const [name, t] of tokensOf(id)) {
      const tw = ext(t).tailwind;
      if (!tw) continue;
      const note = ext(t).tailwindNote;
      if ((last && last !== id) || note) lines.push("");
      if (note) lines.push(comment(note, 78));
      lines.push(`--${tw}: ${css(aliasOf(id, t) ?? `{${id}.${name}}`)};`);
      if (ext(t).tailwindLine) lines.push(`--${tw}--line-height: ${ext(t).tailwindLine};`);
      last = id;
    }
  }
  return `@theme {\n${indent(lines.join("\n").replace(/^\n/, ""), "  ")}\n}`;
}

const h = (n) => Number(n).toString(16).padStart(2, "0").toUpperCase();

/** A token's base value, followed through any token it names. */
function literal(name) {
  const v = ORDER.map((id) => groups[id][name]).find(Boolean)?.$value;
  const ref = typeof v === "string" && v.match(/^\{[^.}]+\.([^}]+)\}$/);
  return ref ? literal(ref[1]) : v;
}

/**
 * A relative oklch() on another token, worked out on that token's own value.
 * The stone ramp is tinted by the accent the user picks, so a phone app and a
 * design tool get it on the default accent.
 */
function relativeOklch(value) {
  const m = value.match(/^oklch\(from var\(--([\w-]+)\)\s+(.+)\)$/);
  if (!m) return null;
  const [L, a, b] = oklabOf(literal(m[1]));
  const hue = (Math.atan2(b, a) * 180) / Math.PI;
  const origin = { l: L, c: Math.hypot(a, b), h: hue < 0 ? hue + 360 : hue };
  const channels = [""];
  let depth = 0;
  for (const ch of m[2]) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === " " && depth === 0) channels.push("");
    else channels[channels.length - 1] += ch;
  }
  const [l, c, h] = channels.map((expr) => {
    const js = expr.replace(/var\(--([\w-]+)\)/g, (_, name) => String(literal(name))).replace(/calc\(/g, "(").replace(/\b(min|max)\(/g, "Math.$1(").replace(/\b([lch])\b/g, (_, k) => String(origin[k]));
    if (!/^[\d.\s+\-*/(),Mathminax]+$/.test(js)) throw new Error(`cannot work out ${expr} in ${value}`);
    return Function(`return ${js}`)();
  });
  return srgbOf([l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]);
}

/** An oklch(), rgb() or hex colour as sRGB channels from 0 to 255, or null for anything else. */
function rgbaOf(value) {
  value = css(value);
  value = relativeOklch(value) ?? value;
  const hex = value.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (hex) return [...[0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)), hex[2] ? parseInt(hex[2], 16) / 255 : 1];
  const lch = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/);
  if (lch) {
    const [l, c, deg] = lch.slice(1, 4).map(Number);
    const rad = (deg * Math.PI) / 180;
    const srgb = srgbOf([l, c * Math.cos(rad), c * Math.sin(rad)]);
    return [...[1, 3, 5].map((i) => parseInt(srgb.slice(i, i + 2), 16)), Number(lch[4] ?? 1)];
  }
  const rgba = value.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/);
  if (rgba) return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), Number(rgba[4] ?? 1)];
  if (value === "transparent") return [0, 0, 0, 0];
  return null;
}

/**
 * A theme token's two sides for a palette of plain values. Where one ramp has a
 * literal and the other a wash of a token, the wash is worked out on that
 * token's own value, so the colour does not drop out of the palette.
 */
function plainSides(t) {
  const { light, dark } = sidesOf(t);
  const wash = (v) => {
    const m = String(v).match(/^color-mix\(in srgb, \{[^.}]+\.([^}]+)\} ([\d.]+)%, transparent\)$/);
    return m ? `rgba(${rgbaOf(literal(m[1])).slice(0, 3).join(", ")}, ${Number(m[2]) / 100})` : v;
  };
  return { light: rgbaOf(dark) ? wash(light) : light, dark: rgbaOf(light) ? wash(dark) : dark };
}

// Dart needs a concrete colour, so an oklch() token is resolved to sRGB here,
// clipped per channel as the browser paints it.
function dartColor(value) {
  if (value === "transparent") return null;
  const c = rgbaOf(value);
  return c && `Color(0x${h(Math.round(c[3] * 255))}${h(c[0])}${h(c[1])}${h(c[2])})`;
}

const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const px = (value) => {
  if (value === "0") return 0;
  const m = String(value).match(/^([\d.]+)(rem|px)$/);
  return m ? (m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1])) : null;
};

// Every group declared wherever a theme is set; its derived tokens carry no
// literal colour and drop out.
function palettes() {
  const themed = ORDER.filter((id) => meta(id).selector === ":root,\n[data-theme]");
  const light = {};
  const dark = {};
  for (const id of themed) {
    for (const [name, t] of tokensOf(id)) {
      if (ext(t).base === false) continue;
      const sides = plainSides(t);
      light[name] = css(sides.light);
      dark[name] = css(sides.dark);
    }
  }
  const oled = { ...dark };
  for (const id of themed) {
    for (const [name, t] of tokensOf(id)) {
      const v = ext(t).modes?.oled;
      if (v !== undefined) oled[name] = css(typeof v === "object" ? (v.dark ?? sidesOf(t).dark) : v);
    }
  }
  const colours = Object.keys(dark).filter((k) => dartColor(dark[k]) && light[k] && dartColor(light[k]));
  return { themed, light, dark, oled, colours };
}

function dartTokens() {
  const { themed, light, dark, oled, colours } = palettes();
  const inkLightness = (theme) => Number(theme === light ? light["ink-l-light"] : light["ink-l-dark"]);

  const metrics = [...tokensOf("layout"), ...tokensOf("button")]
    .filter(([k, t]) => /^(text|btn)-/.test(k) && px(t.$value) !== null)
    .map(([k, t]) => `  static const double ${camel(k)} = ${px(t.$value)};`);

  // The shape engine's three offered shapes; leaf stays hidden, as on the web.
  const radius = Object.fromEntries(tokensOf("shape"));
  const shapeOf = (mode) => Object.fromEntries(Object.entries(radius).map(([k, t]) => [k, mode ? ext(t).modes[mode] : t.$value]));
  const shapes = { round: shapeOf("round"), soft: shapeOf(null), square: shapeOf("square") };
  const shapeEnum = Object.entries(shapes)
    .map(([name, b]) => `  ${name}(card: ${px(b["radius-card"])}, control: ${px(b["radius-control"])}, pill: ${px(b["radius-pill"])})`)
    .join(",\n");
  const defaultShape = readFileSync(new URL("packages/core/src/appearance.ts", repo), "utf8").match(/DEFAULT_SHAPE: Shape = '(\w+)'/)[1];

  const fields = colours.map(camel);
  const palette = (theme) => colours.map((k) => `    ${camel(k)}: ${dartColor(theme[k])},`).join("\n");

  // A deprecated alias names the field that took its place, and the old name
  // stays as an argument and a getter until it goes.
  const renamed = new Map(
    ORDER.flatMap((id) => tokensOf(id).flatMap(([name, t]) => {
      const to = aliasOf(id, t);
      return to ? [[camel(to.slice(1, -1).split(".")[1]), camel(name)]] : [];
    })),
  );
  const renameNote = (f) => `'Use ${f}, the same colour. ${renamed.get(f)} goes in the next major release.'`;
  // A deprecated colour without a twin keeps its value where one is given and
  // reads as its replacement where none is.
  const retired = new Map(themed.flatMap((id) => tokensOf(id).filter(([, t]) => ext(t).dart?.deprecated).map(([name, t]) => [camel(name), ext(t).dart])));
  const retiredNote = (f) => `'${retired.get(f).deprecated}'`;

  const argument = (f) =>
    renamed.has(f)
      ? `    Color? ${f},\n    @Deprecated(${renameNote(f)}) Color? ${renamed.get(f)},`
      : retired.has(f)
        ? `    @Deprecated(${retiredNote(f)}) Color? ${f},`
        : `    required this.${f},`;
  // A const constructor takes no `!`, so the assert holds the requirement and
  // the transparent end of the chain is never reached.
  const initializers = [
    ...fields.filter((f) => renamed.has(f)).map((f) => `assert(${f} != null || ${renamed.get(f)} != null, '${f} is required')`),
    ...fields.filter((f) => renamed.has(f)).map((f) => `${f} = ${f} ?? ${renamed.get(f)} ?? const Color(0x00000000)`),
    ...fields.filter((f) => retired.has(f)).map((f) => `_${f} = ${f}`),
    `inkLightness = inkLightness ?? ${inkLightness(dark)}`,
  ];
  const field = (f) =>
    retired.has(f)
      ? `  final Color? _${f};\n\n  @Deprecated(${retiredNote(f)})\n  Color get ${f} => _${f} ?? this.${retired.get(f).otherwise};\n`
      : `  final Color ${f};`;
  const oldGetters = [...renamed].map(([f, old]) => `  @Deprecated(${renameNote(f)})\n  Color get ${old} => ${f};`).join("\n\n");
  const copyArgument = (f) =>
    renamed.has(f) ? `    Color? ${f},\n    @Deprecated(${renameNote(f)}) Color? ${renamed.get(f)},` : retired.has(f) ? `    @Deprecated(${retiredNote(f)}) Color? ${f},` : `    Color? ${f},`;
  const copyValue = (f) => (renamed.has(f) ? `${f} ?? ${renamed.get(f)} ?? this.${f}` : retired.has(f) ? `${f} ?? _${f}` : `${f} ?? this.${f}`);
  const lerpValue = (f) => (retired.has(f) ? `Color.lerp(${f}, other.${f}, t)` : `Color.lerp(${f}, other.${f}, t)!`);
  const fallbacks = [...retired.values()].some((r) => r.otherwise);
  const deprecated = renamed.size || retired.size;

  return `// Generated by scripts/build-tokens.mjs from packages/core/tokens. Edit the
// source and run the script; a change here is overwritten.
${deprecated ? "\n// The class carries its own deprecated members until the release that removes them.\n// ignore_for_file: deprecated_member_use_from_same_package\n" : ""}
import 'package:flutter/material.dart';
${fallbacks ? "\nimport 'theme.dart';\n" : ""}
/// The colours of one theme, as a [ThemeExtension] an app adds to its
/// [ThemeData] and reads with \`Theme.of(context).extension<GlimTheme>()\`.
@immutable
class GlimTheme extends ThemeExtension<GlimTheme> {
  const GlimTheme({
${fields.map(argument).join("\n")}
    double? inkLightness,
    this.shape = GlimShape.${defaultShape},
  }) : ${initializers.join(",\n       ")};

${fields.map(field).join("\n")}
${oldGetters ? `\n${oldGetters}\n` : ""}
  /// The OKLab lightness the accent's ink moves to, as in tokens.css: at most
  /// this on a light ramp, at least this on a dark one.
  final double inkLightness;

  /// The shape the user chose; it sets the radii of cards, controls and pills.
  final GlimShape shape;

  static const dark = GlimTheme(
${palette(dark)}
    inkLightness: ${inkLightness(dark)},
  );

  /// The dark ramp on true black, for OLED and AMOLED screens.
  static const oled = GlimTheme(
${palette(oled)}
    inkLightness: ${inkLightness(oled)},
  );

  static const light = GlimTheme(
${palette(light)}
    inkLightness: ${inkLightness(light)},
  );

  @override
  GlimTheme copyWith({
${fields.map(copyArgument).join("\n")}
    double? inkLightness,
    GlimShape? shape,
  }) =>
      GlimTheme(
${fields.map((f) => `        ${f}: ${copyValue(f)},`).join("\n")}
        inkLightness: inkLightness ?? this.inkLightness,
        shape: shape ?? this.shape,
      );

  @override
  GlimTheme lerp(GlimTheme? other, double t) {
    if (other == null) return this;
    return GlimTheme(
${fields.map((f) => `      ${f}: ${lerpValue(f)},`).join("\n")}
      inkLightness: inkLightness + (other.inkLightness - inkLightness) * t,
      shape: t < 0.5 ? shape : other.shape,
    );
  }
}

/// The shape engine: how round cards, controls and pills are, in logical pixels.
enum GlimShape {
${shapeEnum};

  const GlimShape({required this.card, required this.control, required this.pill});

  final double card;
  final double control;
  final double pill;
}

/// The lengths of tokens.css in logical pixels, one rem being 16.
abstract final class GlimMetrics {
${metrics.join("\n")}
}
`;
}

// Compose takes the same resolved colours as Flutter, as a data class an app
// reads through GlimStoneTheme, and the lengths as Dp and Sp.
function kotlinTokens() {
  const { light, dark, oled, colours } = palettes();
  const inkLightness = (theme) => Number(theme === light ? light["ink-l-light"] : light["ink-l-dark"]);
  const kotlinColor = (value) => {
    const c = rgbaOf(value);
    return `Color(0x${h(Math.round(c[3] * 255))}${h(c[0])}${h(c[1])}${h(c[2])})`;
  };
  const upper = (name) => name.charAt(0).toUpperCase() + name.slice(1);
  const lengths = [...tokensOf("layout"), ...tokensOf("button"), ...tokensOf("space")]
    .filter(([k, t]) => /^(text|btn|space)-/.test(k) && px(t.$value) !== null)
    .map(([k, t]) => `    val ${camel(k)} = ${px(t.$value)}.${k.startsWith("text-") ? "sp" : "dp"}`);
  const radius = Object.fromEntries(tokensOf("shape"));
  const shapeOf = (mode) => Object.fromEntries(Object.entries(radius).map(([k, t]) => [k, mode ? ext(t).modes[mode] : t.$value]));
  const shapes = { round: shapeOf("round"), soft: shapeOf(null), square: shapeOf("square") };
  const shapeEnum = Object.entries(shapes)
    .map(([name, b]) => `    ${upper(name)}(card = ${px(b["radius-card"])}f, control = ${px(b["radius-control"])}f, pill = ${px(b["radius-pill"])}f)`)
    .join(",\n");
  const defaultShape = readFileSync(new URL("packages/core/src/appearance.ts", repo), "utf8").match(/DEFAULT_SHAPE: Shape = '(\w+)'/)[1];
  const palette = (theme) => colours.map((k) => `            ${camel(k)} = ${kotlinColor(theme[k])},`).join("\n");
  const preset = (name, theme, note) => `${note}        val ${name} = GlimColors(\n${palette(theme)}\n            inkLightness = ${inkLightness(theme)}f,\n        )`;

  return `// Generated by scripts/build-tokens.mjs from packages/core/tokens. Edit the
// source and run the script; a change here is overwritten.

package io.github.junkerderprovinz.glimstone

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * The colours of one theme. An app reads them with GlimTheme.colors inside
 * GlimStoneTheme, and copy() makes a variant.
 */
@Immutable
data class GlimColors(
${colours.map((k) => `    val ${camel(k)}: Color,`).join("\n")}
    /**
     * The OKLab lightness the accent's ink moves to, as in tokens.css: at most
     * this on a light ramp, at least this on a dark one.
     */
    val inkLightness: Float,
    /** The shape the user chose; it sets the radii of cards, controls and pills. */
    val shape: GlimShape = GlimShape.${upper(defaultShape)},
) {
    companion object {
${preset("Dark", dark, "")}

${preset("Oled", oled, "        /** The dark ramp on true black, for OLED and AMOLED screens. */\n")}

${preset("Light", light, "")}
    }
}

/** The shape engine: how round cards, controls and pills are, in dp. */
enum class GlimShape(val card: Float, val control: Float, val pill: Float) {
${shapeEnum},
}

/** The lengths of tokens.css, one rem being 16: the type in sp, the rest in dp. */
object GlimMetrics {
${lengths.join("\n")}
}
`;
}

// React Native takes neither custom properties nor oklch(), so the phone gets
// every colour resolved to sRGB and every length in pixels, as Flutter does.
function nativeTokens() {
  const { light, dark, oled, colours } = palettes();
  const rgb = (value) => {
    const [r, g, b, a] = rgbaOf(value);
    return a === 1 ? `#${h(r)}${h(g)}${h(b)}` : `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;
  };
  const entries = (list) => list.map(([k, v]) => `  ${k}: ${v},`).join("\n");
  const palette = (theme) => entries(colours.map((k) => [camel(k), JSON.stringify(rgb(theme[k]))]));
  const lengths = (id, prefix) =>
    tokensOf(id)
      .filter(([k]) => k.startsWith(prefix))
      .map(([k]) => [camel(k.slice(prefix.length)), px(literal(k))])
      .filter(([, v]) => v !== null);
  const radius = tokensOf("shape");
  const shape = (mode) => entries(radius.map(([k, t]) => [camel(k.slice("radius-".length)), px(mode ? ext(t).modes[mode] : t.$value)]));
  const nested = (text) => indent(text, "  ");

  return `// Generated by scripts/build-tokens.mjs from packages/core/tokens. Edit the
// source and run the script; a change here is overwritten.

const light = {
${palette(light)}
};

/** The colours of one theme as sRGB strings a React Native style takes. */
export type GlimColours = { readonly [K in keyof typeof light]: string };

/** The colours per theme: light, dark, and dark on true black for OLED screens. */
export const colours: { readonly light: GlimColours; readonly dark: GlimColours; readonly oled: GlimColours } = {
  light,
  dark: {
${nested(palette(dark))}
  },
  oled: {
${nested(palette(oled))}
  },
};

/** The spacing steps in pixels, \`space[8]\` being --space-8. */
export const space = {
${entries(lengths("space", "space-"))}
} as const;

/** The radii of the default shape in pixels. */
export const radius = {
${shape(null)}
} as const;

/** The radii of each shape the user can pick, in pixels. */
export const shapes = {
  round: {
${nested(shape("round"))}
  },
  soft: {
${nested(shape(null))}
  },
  square: {
${nested(shape("square"))}
  },
} as const;

/** The type sizes in pixels, \`fontSize.body\` being --text-body. */
export const fontSize = {
${entries(lengths("layout", "text-"))}
} as const;
`;
}

// The Figma variables as the body of Figma's POST /v1/files/:key/variables:
// the colours in a light, a dark and an OLED mode, the shapes, the densities
// and the lengths in pixels. A colour the browser works out from the user's
// accent, such as the ink and the hover steps, has no fixed value and stays
// out; a token that names another becomes an alias to it.
function figmaVariables(resolved) {
  const collections = [];
  const modes = [];
  const variables = [];
  const values = [];
  const ids = new Map();
  const ref = (v) => (typeof v === "string" ? v.match(/^\{([^.}]+)\.([^}]+)\}$/) : null);
  const length = (v) => {
    const s = String(v).replace(/\{([^.}]+)\.([^}]+)\}/g, (_, g, n) => resolved.get(`${g}.${n}`));
    const sum = s.match(/^calc\(([\d.]+rem) \+ ([\d.]+rem)\)$/);
    return sum ? px(sum[1]) + px(sum[2]) : px(s) ?? (/^[\d.]+$/.test(s) ? Number(s) : null);
  };
  const colour = (v) => {
    const c = typeof v === "string" && rgbaOf(v);
    return c ? { r: c[0] / 255, g: c[1] / 255, b: c[2] / 255, a: c[3] } : null;
  };

  function collection(name, modeNames, entries, type) {
    const cid = `collection:${name}`;
    collections.push({ action: "CREATE", id: cid, name, initialModeId: `mode:${name}:${modeNames[0]}` });
    modeNames.forEach((m, i) => modes.push({ action: i ? "CREATE" : "UPDATE", id: `mode:${name}:${m}`, name: m, variableCollectionId: cid }));
    for (const { path, perMode, description } of entries) {
      const parsed = perMode.map((v) => {
        const r = ref(v);
        if (r && ids.has(`${r[1]}.${r[2]}`)) return { type: "VARIABLE_ALIAS", id: ids.get(`${r[1]}.${r[2]}`) };
        return type === "COLOR" ? colour(v) : length(v);
      });
      if (parsed.some((p) => p === null || p === undefined || Number.isNaN(p))) continue;
      const vid = `variable:${path}`;
      ids.set(path, vid);
      variables.push({ action: "CREATE", id: vid, name: path.replace(".", "/"), variableCollectionId: cid, resolvedType: type, ...(description ? { description } : {}) });
      parsed.forEach((value, i) => values.push({ variableId: vid, modeId: `mode:${name}:${modeNames[i]}`, value }));
    }
  }

  const sizes = [];
  for (const id of ["space", "layout", "button", "focus"]) {
    for (const [name, t] of tokensOf(id)) sizes.push({ path: `${id}.${name}`, perMode: [t.$value] });
  }
  collection("Size", ["Value"], sizes, "FLOAT");

  const shape = tokensOf("shape").map(([name, t]) => ({ path: `shape.${name}`, perMode: [t.$value, ext(t).modes.round, ext(t).modes.square] }));
  collection("Shape", ["Soft", "Round", "Square"], shape, "FLOAT");

  const density = tokensOf("density").map(([name, t]) => ({ path: `density.${name}`, perMode: [t.$value, ext(t).modes.compact, ext(t).modes.airy] }));
  collection("Density", ["Normal", "Compact", "Airy"], density, "FLOAT");

  const colours = [];
  for (const id of ORDER.filter((g) => meta(g).theme)) {
    for (const [name, t] of tokensOf(id)) {
      if (ext(t).base === false) continue;
      const { light, dark } = plainSides(t);
      const oled = ext(t).modes?.oled;
      const oledDark = oled === undefined ? dark : typeof oled === "object" ? (oled.dark ?? dark) : oled;
      colours.push({ path: `${id}.${name}`, perMode: [light, dark, oledDark], description: t.$description?.split("\n\n")[0] });
    }
  }
  collection("Colour", ["Light", "Dark", "OLED"], colours, "COLOR");

  return JSON.stringify({ variableCollections: collections, variableModes: modes, variables, variableModeValues: values }, null, 1) + "\n";
}

/** `text` with the part between a region's markers replaced by `body`. */
function splice(text, name, body, file) {
  const begin = text.match(new RegExp(`/\\* tokens:${name} begin[^*]*\\*/\\n`));
  const end = text.indexOf(`/* tokens:${name} end */`);
  if (!begin || end < 0) throw new Error(`${file} has no tokens:${name} markers`);
  return text.slice(0, begin.index + begin[0].length) + body + "\n" + text.slice(end);
}

StyleDictionary.registerFormat({
  name: "glimstone/css",
  format: ({ options }) => options.groups.map((id) => (id.startsWith("@") ? sharedCss(id.slice(1)) : groupCss(id))).join("\n\n"),
});
StyleDictionary.registerFormat({ name: "glimstone/tailwind", format: () => tailwindTheme() });
StyleDictionary.registerFormat({ name: "glimstone/dart", format: () => dartTokens() });
StyleDictionary.registerFormat({ name: "glimstone/native", format: () => nativeTokens() });
StyleDictionary.registerFormat({ name: "glimstone/kotlin", format: () => kotlinTokens() });
StyleDictionary.registerFormat({
  name: "glimstone/figma",
  format: ({ dictionary }) => {
    const count = ORDER.reduce((n, id) => n + tokensOf(id).length, 0);
    if (dictionary.allTokens.length !== count) throw new Error(`Style Dictionary read ${dictionary.allTokens.length} tokens where the source holds ${count}`);
    return figmaVariables(new Map(dictionary.allTokens.map((t) => [t.path.join("."), t.$value])));
  },
});

const sd = new StyleDictionary({
  // Style Dictionary globs, and a glob takes forward slashes on Windows too.
  source: [`${fileURLToPath(source).replaceAll("\\", "/")}*.tokens.json`],
  usesDtcg: true,
  log: { verbosity: "silent", warnings: "disabled" },
  platforms: {
    glimstone: {
      files: [
        ...Object.entries(REGIONS).map(([name, list]) => ({ destination: `region:${name}`, format: "glimstone/css", options: { groups: list } })),
        { destination: "tailwind", format: "glimstone/tailwind" },
        { destination: "dart", format: "glimstone/dart" },
        { destination: "native", format: "glimstone/native" },
        { destination: "kotlin", format: "glimstone/kotlin" },
        { destination: "figma", format: "glimstone/figma" },
      ],
    },
  },
});
const built = Object.fromEntries((await sd.formatPlatform("glimstone")).map((f) => [f.destination, f.output]));

const tokensCss = new URL("packages/core/tokens.css", repo);
const tailwindCss = new URL("packages/core/tailwind-theme.css", repo);
let stylesheet = readFileSync(tokensCss, "utf8");
for (const name of Object.keys(REGIONS)) stylesheet = splice(stylesheet, name, built[`region:${name}`], "tokens.css");
const outputs = [
  [tokensCss, stylesheet],
  [tailwindCss, splice(readFileSync(tailwindCss, "utf8"), "theme", built.tailwind, "tailwind-theme.css")],
  [new URL("packages/flutter/lib/src/tokens.g.dart", repo), built.dart],
  [new URL("packages/core/src/tokens.ts", repo), built.native],
  [new URL("packages/compose/glimstone/src/main/kotlin/io/github/junkerderprovinz/glimstone/Tokens.g.kt", repo), built.kotlin],
  [new URL("packages/core/figma-variables.json", repo), built.figma],
];

const read = (url) => {
  try {
    return readFileSync(url, "utf8");
  } catch {
    return "";
  }
};
const stale = outputs.filter(([url, text]) => read(url) !== text).map(([url]) => fileURLToPath(url).slice(fileURLToPath(repo).length));
if (process.argv.includes("--check")) {
  if (stale.length) {
    console.error(`out of date with packages/core/tokens: ${stale.join(", ")}; run node scripts/build-tokens.mjs`);
    process.exit(1);
  }
  console.log("every generated token file matches its source");
} else {
  for (const [url, text] of outputs) writeFileSync(url, text);
  console.log(stale.length ? `wrote ${stale.join(", ")}` : "nothing to write");
}
