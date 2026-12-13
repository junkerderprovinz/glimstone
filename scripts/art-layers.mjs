// Turns a layered SVG into a GlimStone picture (.glim-art in tokens.css): the
// colours it was drawn in become the theme's, each named group a part with its
// motion and its turn, and every id takes a prefix so two pictures can share a
// page. The source has to keep to PALETTE, so a picture never ships a colour
// that ignores the theme.
//
// node scripts/art-layers.mjs <in.svg> <out.svg> <prefix> <parts.json>
// parts.json maps a group's id to { "motion": "rise" | "pop" | "turn" | "draw" | "burst", "layer": n },
// and "idle": true keeps a popped part drifting up and down once it has landed, "idle": "x" to and fro,
// "idle": "orbit" circling a point below it at an even speed, for a round spark,
// and "idle": "twinkle" sparkling in place, for a glint.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const PALETTE = {
  "#fcc419": "accent",
  "#c99a0e": "accent-shade",
  "#4a4a4a": "stone",
  "#3a3a3a": "stone-shade",
  "#2a2a2a": "deep",
  "#8a8a8a": "detail",
  "#f2f2f2": "cut",
  "#40c057": "ok",
  "#2f9e44": "ok-shade",
};

const DRAWN = new Set(["path", "circle", "ellipse", "line", "polyline", "polygon", "rect"]);

function role(hex) {
  const name = PALETTE[hex.toLowerCase()];
  if (!name) throw new Error(`${hex} is not in the picture palette`);
  return name;
}

function attr(attrs, name) {
  return attrs.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

function without(attrs, name) {
  return attrs.replace(new RegExp(`\\s+${name}="[^"]*"`), "");
}

export function themeArt(source, { prefix, parts }) {
  const tokens = source.replace(/<\?xml[^>]*\?>/, "").replace(/<!--[\s\S]*?-->/g, "").match(/<[^>]+>|[^<]+/g) ?? [];
  const out = [];
  // One entry per open element: how many wrapper groups its close has to shut,
  // and whether a line inside it draws itself.
  const open = [];
  for (const token of tokens) {
    if (!token.startsWith("<")) {
      out.push(token);
      continue;
    }
    if (token.startsWith("</")) {
      const el = open.pop();
      out.push("</g>".repeat(el?.wrapped ?? 0) + token);
      continue;
    }
    const [, name, raw, self] = token.match(/^<([\w:-]+)([^>]*?)\s*(\/?)>$/);
    let attrs = raw;
    const classes = [];
    for (const kind of ["fill", "stroke"]) {
      const value = attr(attrs, kind);
      if (value?.startsWith("#")) {
        classes.push(`glim-art-${kind}-${role(value)}`);
        attrs = without(attrs, kind);
      }
    }
    attrs = attrs.replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`).replace(/\shref="#([^"]+)"/g, ` href="#${prefix}-$1"`);
    const id = attr(attrs, "id");
    const part = id ? parts[id] : undefined;
    const drawing = open.some((el) => el.draws) || part?.motion === "draw";
    if (drawing && DRAWN.has(name)) attrs = attrs.replace(/(\sd="[^"]*")|$/, (m, d) => (d ? `${d} pathLength="1"` : ' pathLength="1"'));

    if (name === "svg") {
      const box = attr(attrs, "viewBox");
      const own = attr(attrs, "class");
      out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="${["glim-art", own].filter(Boolean).join(" ")}" aria-hidden="true">`);
      open.push({});
      continue;
    }

    let wrapper = "";
    if (id) attrs = without(attrs, "id");
    let head = id ? ` id="${prefix}-${id}"` : "";
    if (part) {
      head += ` data-part="${id}"`;
      if (part.layer) classes.push(`glim-art-l${part.layer}`);
      // The part itself travels in from its depth, so its own motion goes on a
      // group inside it, where neither replaces the other or the part's own
      // transform attribute. A single shape keeps its motion and stays at its depth.
      if (part.motion !== "rise") {
        if (name === "g" && part.idle === "orbit") wrapper = `<g class="glim-art-${part.motion}"><g class="glim-art-orbit">`;
        else if (name === "g" && part.idle === "twinkle") wrapper = `<g class="glim-art-${part.motion} glim-art-twinkle">`;
        else if (name === "g") wrapper = `<g class="glim-art-${part.motion}${part.idle ? ` glim-art-idle${part.idle === "x" ? " glim-art-idle-x" : ""}` : ""}">`;
        else if (part.motion !== "draw" && attr(attrs, "transform") !== undefined) throw new Error(`${id} moves and has a transform, so it has to be a group`);
        else classes.unshift(`glim-art-${part.motion}`);
      }
    }
    const existing = attr(attrs, "class");
    if (existing !== undefined) {
      attrs = without(attrs, "class");
      classes.unshift(existing);
    }
    const tail = classes.length ? ` class="${classes.join(" ")}"` : "";
    out.push(`<${name}${head}${attrs.trimEnd()}${tail}${self ? " /" : ""}>${wrapper}`);
    if (!self) open.push({ wrapped: wrapper.split("<g").length - 1, draws: part?.motion === "draw" });
  }
  return out.join("").replace(/\n\s*\n+/g, "\n").trim() + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [input, output, prefix, parts] = process.argv.slice(2);
  writeFileSync(output, themeArt(readFileSync(input, "utf8"), { prefix, parts: JSON.parse(readFileSync(parts, "utf8")) }));
}
