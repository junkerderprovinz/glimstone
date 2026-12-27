import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { themeArt } from '../../../scripts/art-layers.mjs';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');

const SOURCE = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <defs><clipPath id="clip-a"><rect x="0" y="0" width="10" height="10" /></clipPath></defs>
  <g id="disc"><circle cx="50" cy="50" r="20" fill="#40C057" /></g>
  <g id="check"><path d="M 40 50 L 48 58 L 62 42" fill="none" stroke="#F2F2F2" stroke-width="6" /></g>
  <g id="spark" transform="translate(50, 10)"><rect clip-path="url(#clip-a)" width="4" height="4" fill="#fcc419" /></g>
</svg>`;

const PARTS = { disc: { motion: 'pop', layer: 0 }, check: { motion: 'draw', layer: 1 }, spark: { motion: 'burst', layer: 2 } };

test('a picture paints with the theme, never with the colours it was drawn in', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: PARTS });
  assert.doesNotMatch(svg, /#[0-9a-f]{6}/i);
  assert.match(svg, /<circle cx="50" cy="50" r="20" class="glim-art-fill-ok" \/>/);
  assert.match(svg, /stroke-width="6" class="glim-art-stroke-cut"/);
  assert.match(svg, /class="glim-art-fill-accent"/);
});

test('every colour a picture may use has its token', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: PARTS });
  for (const [, kind, role] of svg.matchAll(/glim-art-(fill|stroke)-([a-z-]+)/g)) {
    assert.match(CSS, new RegExp(`\\.glim-art-${kind}-${role} \\{ ${kind}: var\\(--art-${role}\\); \\}`), role);
  }
});

test('a state picture draws in the colour of its state', () => {
  for (const state of ['ok', 'warn', 'fail']) {
    const svg = readFileSync(new URL(`../art/status-${state}.svg`, import.meta.url), 'utf8');
    assert.doesNotMatch(svg, /currentColor/, state);
    assert.deepEqual(new Set([...svg.matchAll(/glim-art-(?:fill|stroke)-([a-z-]+)/g)].map((m) => m[1])), new Set([state]));
    assert.match(CSS, new RegExp(`--art-${state}: var\\(--status-${state}-solid\\);`));
    for (const kind of ['fill', 'stroke']) assert.ok(CSS.includes(`.glim-art-${kind}-${state} { ${kind}: var(--art-${state}); }`), `${kind} ${state}`);
  }
});

test('on the light ramp a picture takes the accent pure and shades it toward its ink, not black', () => {
  const art = CSS.slice(CSS.indexOf('.glim-art {'), CSS.indexOf('}', CSS.indexOf('.glim-art {')));
  const accent = art.match(/--art-accent: (.+);/)![1];
  const shade = art.match(/--art-accent-shade: (.+);/)![1];
  assert.match(accent, /^light-dark\(var\(--accent\), /);
  assert.match(shade, /^light-dark\(color-mix\(in oklab, var\(--accent\), oklab\(from var\(--accent-ink\) /);
  assert.doesNotMatch(shade.slice(0, shade.indexOf('), color-mix(in oklab, var(--art-accent)')), /black/);
});

test('a colour outside the palette stops the picture from being written', () => {
  assert.throws(() => themeArt(SOURCE.replace('#40C057', '#123456'), { prefix: 'seal', parts: PARTS }), /#123456/);
});

test('a picture is sized by its box and hidden from assistive technology', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: PARTS });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 100 100" class="glim-art" aria-hidden="true">/);
});

test('ids stay unique when two pictures stand on one page', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: PARTS });
  assert.match(svg, /<clipPath id="seal-clip-a">/);
  assert.match(svg, /clip-path="url\(#seal-clip-a\)"/);
  assert.match(svg, /<g id="seal-disc" data-part="disc"/);
});

test('each part takes its motion and its turn', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: PARTS });
  assert.match(svg, /<g id="seal-disc" data-part="disc"><g class="glim-art-pop">/);
  assert.match(svg, /<g id="seal-check" data-part="check" class="glim-art-l1"><g class="glim-art-draw">/);
});

test('a line that draws itself is measured as one whole length', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: PARTS });
  assert.match(svg, /<path d="M 40 50 L 48 58 L 62 42" pathLength="1"/);
});

test('a part placed by a transform keeps its place while it moves', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: PARTS });
  assert.match(svg, /<g id="seal-spark" data-part="spark" transform="translate\(50, 10\)" class="glim-art-l2"><g class="glim-art-burst">/);
});

test('a single shape can be a part of its own, such as the line a mask draws', () => {
  const source = SOURCE.replace('<rect x="0" y="0" width="10" height="10" />', '<circle id="edge" cx="5" cy="5" r="4" stroke="white" />');
  const svg = themeArt(source, { prefix: 'seal', parts: { ...PARTS, edge: { motion: 'draw', layer: 3 } } });
  assert.match(svg, /<circle id="seal-edge" data-part="edge" cx="5" cy="5" r="4" stroke="white" pathLength="1" class="glim-art-draw glim-art-l3" \/>/);
});

test('an orbiting part circles inside its pop, closing every group it opened', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: { ...PARTS, disc: { motion: 'pop', layer: 3, idle: 'orbit' } } });
  assert.match(svg, /<g id="seal-disc" data-part="disc" class="glim-art-l3"><g class="glim-art-pop"><g class="glim-art-orbit"><circle[^>]*\/><\/g><\/g><\/g>/);
  assert.doesNotMatch(svg, /glim-art-orbit-keep/);
});

test('a twinkling part sparkles inside its pop', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: { ...PARTS, disc: { motion: 'pop', layer: 3, idle: 'twinkle' } } });
  assert.match(svg, /<g id="seal-disc" data-part="disc" class="glim-art-l3"><g class="glim-art-pop glim-art-twinkle"><circle/);
});

test('a part that only comes together carries no motion of its own', () => {
  const svg = themeArt(SOURCE, { prefix: 'seal', parts: { ...PARTS, disc: { motion: 'rise', layer: 2 } } });
  assert.match(svg, /<g id="seal-disc" data-part="disc" class="glim-art-l2"><circle/);
});

test('a picture keeps the kind it names on its root', () => {
  const svg = themeArt(SOURCE.replace('height="100">', 'height="100" class="glim-flow">'), { prefix: 'flow', parts: PARTS });
  assert.match(svg, /^<svg [^>]*class="glim-art glim-flow"/);
});

const ART = new URL('../art/', import.meta.url);
const PICTURES = readdirSync(ART).filter((name) => name.endsWith('.svg')).map((name) => [name, readFileSync(new URL(name, ART), 'utf8')] as const);

test('no house picture stands on a plinth or a shadow band', () => {
  for (const [name, svg] of PICTURES) {
    assert.doesNotMatch(svg, /data-part="(plinth|shadow|ground)"/, name);
  }
});

test('a picture draws a stone line only as the way something travels', () => {
  for (const [name, svg] of PICTURES) {
    if (/data-part="parcel"/.test(svg)) continue;
    assert.doesNotMatch(svg, /glim-art-stroke-stone(-shade)?"/, name);
  }
});
