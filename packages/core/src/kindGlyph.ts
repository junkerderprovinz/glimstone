// The glyph for each kind of instance a group of paired apps holds, in
// KnightLoader's drawings, so BombVault, ArrowLoop and KnightLoader show one
// picture per kind. The drawings are plain data for any framework, a phone
// app's SvgXml included.

import type { GlyphDrawing } from "./glyphStyle.ts";

/** The kinds in the order a list of them reads. */
export const INSTANCE_KINDS = ["container", "server", "desktop", "phone", "extension"] as const;

/** Where an instance runs: a container, a plain server program, a desktop app, a phone or a browser extension. */
export type InstanceKind = (typeof INSTANCE_KINDS)[number];

// The ink's longer side spans three quarters of the box, as every glyph of the
// assortment does, so drawings made on different grids read as one size.
const INK_SHARE = 0.75;
const round = (n: number) => Math.round(n * 1000) / 1000;

function framed(ink: [number, number, number, number], d: string, evenOdd = true): GlyphDrawing {
  const [x, y, w, h] = ink;
  const side = Math.max(w, h) / INK_SHARE;
  return {
    viewBox: [x + (w - side) / 2, y + (h - side) / 2, side, side].map(round).join(" "),
    svg: evenOdd ? `<path fill-rule="evenodd" clip-rule="evenodd" d="${d}"/>` : `<path d="${d}"/>`,
  };
}

/**
 * Each kind's filled drawing in the current colour. The glyph stands where a
 * logo would, so like a logo it keeps this drawing under the line glyph style.
 * The phone, the desktop and the browser are IconPhone, IconTabApp and
 * IconBrowser of the assortment (Streamline, CC BY 4.0), the container is
 * Docker's whale from Dashboard Icons (Apache-2.0), and the server's two rack
 * units were drawn for KnightLoader.
 */
export const KIND_GLYPHS: Record<InstanceKind, GlyphDrawing> = {
  container: framed(
    [-0.07, 71.3, 511.97, 369.5],
    "M501.4 212.3c-11.5-8-38-11-58.6-7-2.4-20-13.5-37.5-32.7-53l-11-8-7.7 11.5c-9.6 15-14.4 36-13 56 .5 7 2.9 19.5 10.1 30.5-6.7 4-20.7 9-38.9 9H2.3l-1 4c-3.4 20-3.4 82.5 36 130.5 29.8 36.5 74 55 132.1 55 125.9 0 219.1-60.5 262.8-170 17.3.5 54.3 0 73-37.5.5-1 1.4-3 4.8-10.5l1.9-4zM280 71.3h-52.8v50H280zm0 60h-52.8v50H280zm-62.5 0h-52.8v50h52.8zm-62.4 0h-52.8v50h52.8zm-62.5 60H39.8v50h52.8zm62.5 0h-52.8v50h52.8zm62.4 0h-52.8v50h52.8zm62.5 0h-52.8v50H280zm62.4 0h-52.8v50h52.8z",
    false,
  ),
  server: framed(
    [1, 1.5, 12, 11],
    "M2.5 1.5h9A1.5 1.5 0 0 1 13 3v1.75a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 1 4.75V3a1.5 1.5 0 0 1 1.5-1.5ZM4 3.125a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM7 3.25h3.5a.625.625 0 0 1 0 1.25H7a.625.625 0 0 1 0-1.25ZM2.5 7.75h9A1.5 1.5 0 0 1 13 9.25V11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 1 11V9.25a1.5 1.5 0 0 1 1.5-1.5ZM4 9.375a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM7 9.5h3.5a.625.625 0 0 1 0 1.25H7a.625.625 0 0 1 0-1.25Z",
  ),
  desktop: framed(
    [0, 2, 14, 12],
    "M8 2c-0.55229 0 -1 0.44772 -1 1v0.46875h0.5c1.51878 0 2.75 1.23122 2.75 2.75V6.375l3.75 0V3c0 -0.55228 -0.4477 -1 -1 -1H8Zm-0.10887 11.8713C7.96169 13.6668 8 13.4472 8 13.2188c0 -0.0991 -0.0072 -0.1964 -0.0211 -0.2916 1.29049 -0.2266 2.2711 -1.353 2.2711 -2.7084V7.625l3.75 0V13c0 0.5523 -0.4477 1 -1 1H8.5c-0.21677 0 -0.4228 -0.046 -0.60887 -0.1287Zm4.78077 -9.6838c0 0.42284 -0.3428 0.76562 -0.7657 0.76562 -0.4228 0 -0.7656 -0.34278 -0.7656 -0.76562s0.3428 -0.76562 0.7656 -0.76562c0.4229 0 0.7657 0.34278 0.7657 0.76562ZM0 6.21875c0 -0.82843 0.671573 -1.5 1.5 -1.5h6c0.82843 0 1.5 0.67157 1.5 1.5v4.00005c0 0.8284 -0.67157 1.5 -1.5 1.5H5.25v0.75H6c0.41421 0 0.75 0.3357 0.75 0.75 0 0.4142 -0.33579 0.75 -0.75 0.75H3c-0.41421 0 -0.75 -0.3358 -0.75 -0.75 0 -0.4143 0.33579 -0.75 0.75 -0.75h0.75v-0.75H1.5c-0.828427 0 -1.5 -0.6716 -1.5 -1.5V6.21875Z",
  ),
  phone: framed(
    [2, 0, 10, 14],
    "M3.5 1.75c0 -0.13807 0.11193 -0.25 0.25 -0.25h6.5c0.1381 0 0.25 0.11193 0.25 0.25v10.5c0 0.1381 -0.1119 0.25 -0.25 0.25H3.80187c-0.00499 -0.0021 -0.01076 -0.0046 -0.01724 -0.0076 -0.04612 -0.0217 -0.10526 -0.0581 -0.16134 -0.106 -0.0566 -0.0482 -0.09333 -0.0937 -0.11253 -0.1264 -0.0059 -0.0101 -0.00911 -0.0171 -0.01076 -0.0212V1.75ZM3.75 0C2.7835 0 2 0.783502 2 1.75v10.5c0 0.5919 0.36126 1.0316 0.65 1.2778 0.15613 0.1331 0.32809 0.2431 0.49782 0.3227 0.15436 0.0724 0.36996 0.1495 0.60218 0.1495h6.5c0.9665 0 1.75 -0.7835 1.75 -1.75V1.75C12 0.783502 11.2165 0 10.25 0h-6.5ZM6.5 9.75c-0.41421 0 -0.75 0.3358 -0.75 0.75s0.33579 0.75 0.75 0.75h1c0.41421 0 0.75 -0.3358 0.75 -0.75s-0.33579 -0.75 -0.75 -0.75h-1Z",
  ),
  extension: framed(
    [0.046, 0.047, 13.908, 13.908],
    "M1.546 12.25V3.314h10.908v8.934a0.204 0.204 0 0 1 -0.205 0.205H1.751a0.204 0.204 0 0 1 -0.205 -0.205Zm-1.5 -10.5C0.046 0.81 0.81 0.047 1.751 0.047h10.498c0.942 0 1.705 0.763 1.705 1.705V12.25c0 0.942 -0.763 1.705 -1.705 1.705H1.751A1.704 1.704 0 0 1 0.046 12.25V1.751Z",
  ),
};

/** A kind's glyph as a whole `<svg>`, `px` square, hidden from a screen reader since a word names the kind beside it. */
export function kindGlyphSvg(kind: InstanceKind, px = 22): string {
  const { viewBox, svg } = KIND_GLYPHS[kind];
  return `<svg viewBox="${viewBox}" width="${px}" height="${px}" fill="currentColor" aria-hidden="true">${svg}</svg>`;
}

// The words the apps report for where an instance runs, where a phone also
// goes by android or mobile.
const WORDS = new Map<string, InstanceKind>([
  ["container", "container"],
  ["server", "server"],
  ["desktop", "desktop"],
  ["phone", "phone"],
  ["android", "phone"],
  ["mobile", "phone"],
  ["extension", "extension"],
]);

/** The kind an app's word for an instance stands for, or undefined for a word no app reports. */
export function instanceKindOf(word: string | undefined): InstanceKind | undefined {
  return word === undefined ? undefined : WORDS.get(word.trim().toLowerCase());
}
