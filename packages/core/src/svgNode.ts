// SVG markup turned into elements by the XML parser rather than written as
// HTML. The parser runs no script and the result is adopted into the page, so
// a strict content policy and a browser extension's linter accept it.

import { markSvg, type Mark } from "./marks.ts";

const SVG_NS = "http://www.w3.org/2000/svg";

/** One `<svg>` element from its markup, which may leave out the namespace. */
export function svgNode(markup: string, doc: Document = document): SVGSVGElement {
  const source = markup.includes("xmlns=") ? markup : markup.replace("<svg", `<svg xmlns="${SVG_NS}"`);
  const parsed = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
  return doc.importNode(parsed, true) as unknown as SVGSVGElement;
}

/** A mark as an element, the counterpart of `markSvg` for a page that builds with DOM calls. */
export function markNode(mark: Mark, doc: Document = document): SVGSVGElement {
  return svgNode(markSvg(mark), doc);
}

/**
 * Gives the ids in a drawing's markup a scope of their own. A page finds an id
 * by its first element, so two drawings that share a gradient's name lose it
 * in both once the first of them is hidden.
 */
export function scopeSvgIds(markup: string, scope: string): string {
  if (!markup.includes("id=")) return markup;
  const own = scope.replace(/[^\w-]/g, "");
  return markup.replace(/(\sid="|\burl\(['"]?#|\bhref="#)([^"')]+)/g, `$1${own}-$2`);
}
