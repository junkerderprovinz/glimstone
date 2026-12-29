import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { accentHovers, accentInks, accentRaised, contrastOn, contrastRatio, MIN_HOVER_STEP, MIN_TEXT_CONTRAST, raisedCss } from '../src/contrast.ts';
import { ACCENTS, hueVars, RAINBOW } from '../src/appearance.ts';
import { darkenTo, GLYPH_LIGHTNESS, srgbOf, type Oklab } from '../src/oklab.ts';
import { CAPTCHA_MARKS } from '../src/captchaMarks.ts';
import { DOWNLOAD_MARKS } from '../src/downloadMarks.ts';
import { IDENTITY_MARKS } from '../src/identityMarks.ts';
import { MCP_MARKS } from '../src/mcpMarks.ts';
import { OFFICE_MARKS } from '../src/officeMarks.ts';
import { REGISTRY_MARKS } from '../src/registryMarks.ts';
import { SERVICE_MARKS } from '../src/serviceMarks.ts';
import { STORAGE_MARKS } from '../src/storageMarks.ts';
import { TRANSFER_MARKS } from '../src/transferMarks.ts';
import { VPN_MARKS } from '../src/vpnMarks.ts';

// What tokens.css promises, read from tokens.css itself, so a changed value is
// measured rather than trusted.
// The plain values at the end are for browsers without relative colours (relativeColour.test.ts).
const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').split('@supports not (color: oklch(from')[0]!;
// A layout stops at a window, which layout.test.ts holds; here its rules are read by their page selector.
const bare = css.replace(/\/\*[\s\S]*?\*\//g, '').replaceAll(':where(:not(.glim-modal-card *, .glim-sheet-panel *))', '');

/** The custom properties of the first block that opens with `head` and declares `has`. */
function block(head: string, has: string): Record<string, string> {
  for (let start = bare.indexOf(head + ' {'); start >= 0; start = bare.indexOf(head + ' {', start + 1)) {
    const body = bare.slice(start + head.length + 2, bare.indexOf('}', start));
    const props: Record<string, string> = {};
    for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) props[m[1]!] = m[2]!.trim();
    if (has in props) return props;
  }
  assert.fail(`no block ${head} with ${has}`);
}

const props = (body: string) =>
  Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()])) as Record<string, string>;

// The contrast step's overrides, and the sheet without them for the plain look.
const MORE_BLOCK = /@media \(prefers-contrast: more\) \{\s*:root,\s*\[data-theme\] \{([^}]*)\}\s*\}/;
const more = props(bare.match(MORE_BLOCK)![1]!);
const plain = bare.replace(MORE_BLOCK, '');

// Every block declared wherever a theme is set: the palette, the hover steps and
// the elevation, with the ground tone the stone takes from the root.
const themed = Object.assign(
  block(':root', '--tone'),
  ...[...plain.matchAll(/:root,\s*\[data-theme\] \{([^}]*)\}/g)].map(([, body]) => props(body!)),
) as Record<string, string>;
const STRENGTHS = { neutral: block(':root[data-tone="neutral"]', '--tone-strength'), soft: {}, strong: block(':root[data-tone="strong"]', '--tone-strength') };
const oledBlock = block('[data-oled]', '--stone-ground');

// The hover tints, declared again inside a rainbow position so they take its hue.
const hoverBlock = block(':root,\n[data-theme],\n[data-rainbow] .glim-hue', '--hover');
const oledHoverBlock = block('[data-oled],\n[data-oled][data-rainbow] .glim-hue', '--hover');

// The side of every light-dark() a theme takes, kept in the scope beside the tokens.
const SCHEME = '@scheme';
const THEMES: Record<string, Record<string, string>> = {
  dark: { ...themed, ...hoverBlock, [SCHEME]: 'dark' },
  OLED: { ...themed, ...oledBlock, ...hoverBlock, ...oledHoverBlock, [SCHEME]: 'dark' },
  light: { ...themed, ...hoverBlock, [SCHEME]: 'light' },
  'dark with more contrast': { ...themed, ...hoverBlock, ...more, [SCHEME]: 'dark' },
  'OLED with more contrast': { ...themed, ...oledBlock, ...hoverBlock, ...oledHoverBlock, ...more, [SCHEME]: 'dark' },
  'light with more contrast': { ...themed, ...hoverBlock, ...more, [SCHEME]: 'light' },
};

// On the contrast step the text that carries meaning reaches AAA on the page
// and on a card.
const AAA = 7;
const MORE_TEXT = ['--stone-text', '--stone-text-sub', '--stone-text-muted', '--accent-ink', '--field-placeholder'];

// A ring stands on the ground around a control: the page, the rail, a card, a
// well, or a row's hover fill when the ring is drawn inside the row.
const RING_GROUNDS = ['--stone-ground', '--stone-sidebar', '--stone-surface', '--stone-surface2', '--hover', '--surface-overlay'];
// A field is filled with surface2 on a card and with surface3 in a well or a
// sub-card.
const FIELD_GROUNDS = ['--stone-surface', '--stone-surface2', '--stone-surface3'];

const MIN_GRAPHIC_CONTRAST = 3;

type Rgba = [number, number, number, number];

function parse(colour: string): Rgba {
  if (/^#[0-9a-f]{6}$/i.test(colour)) {
    const n = parseInt(colour.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const m = colour.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/);
  assert.ok(m, `cannot read ${colour}`);
  return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
}

const hex = (c: Rgba) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/** A colour as it lands on an opaque ground, translucent ones blended over it. */
function over(colour: Rgba, ground: Rgba): string {
  const a = colour[3];
  return hex([0, 1, 2].map((i) => colour[i]! * a + ground[i]! * (1 - a)) as unknown as Rgba);
}

/** `amount` of `a` mixed with `b`, the way color-mix() in srgb mixes. */
function mix(a: Rgba, amount: number, b: Rgba): Rgba {
  const alpha = a[3] * amount + b[3] * (1 - amount);
  if (alpha === 0) return [0, 0, 0, 0];
  const ch = (i: number) => (a[i]! * a[3] * amount + b[i]! * b[3] * (1 - amount)) / alpha;
  return [ch(0), ch(1), ch(2), alpha];
}

/** The arguments of a function, split where `separator` stands outside any brackets. */
function split(args: string, separator: RegExp): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '(') depth++;
    else if (args[i] === ')') depth--;
    else if (depth === 0 && separator.test(args[i]!)) {
      if (i > from) out.push(args.slice(from, i).trim());
      from = i + 1;
    }
  }
  if (from < args.length) out.push(args.slice(from).trim());
  return out.filter(Boolean);
}

const NAMED: Record<string, Rgba> = { black: [0, 0, 0, 1], white: [255, 255, 255, 1], transparent: [0, 0, 0, 0] };

/** Works out one channel of a relative colour, with `keys` naming the origin's channels in order. */
function channel(expr: string, origin: Oklab, scope: Record<string, string>, keys = 'lab'): number {
  const js = expr
    .replace(/var\((--[\w-]+)\)/g, (_, name: string) => String(Number(scope[name])))
    .replace(/calc\(/g, '(')
    .replace(/\b(min|max)\(/g, 'Math.$1(')
    .replace(new RegExp(`\\b([${keys}])\\b`, 'g'), (_, k: string) => String(origin[keys.indexOf(k)]));
  assert.match(js, /^[\d.\s+\-*/(),eMathminax]+$/, `cannot work out ${expr}`);
  return Function(`return ${js}`)() as number;
}

function fromOklab(lab: Oklab, alpha = 1): Rgba {
  return [...parse(srgbOf(lab)).slice(0, 3), alpha] as Rgba;
}

/**
 * Resolves a token value the way the browser would, for the subset of CSS the
 * colour tokens use: hex, rgba(), oklch(), a relative oklab() built on another
 * colour, var() with a fallback, light-dark() and a two-colour color-mix() in
 * srgb.
 */
function resolve(value: string, scope: Record<string, string>): Rgba {
  const v = value.trim();
  if (NAMED[v]) return NAMED[v];
  const ref = v.match(/^var\((--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/);
  if (ref) {
    const own = scope[ref[1]!];
    if (own !== undefined) return resolve(own, scope);
    assert.ok(ref[2], `${ref[1]} is undefined and has no fallback`);
    return resolve(ref[2], scope);
  }
  const ld = v.match(/^light-dark\(([\s\S]+)\)$/);
  if (ld) return resolve(split(ld[1]!, /,/)[scope[SCHEME] === 'light' ? 0 : 1]!, scope);
  const rel = v.match(/^oklab\(from\s+([\s\S]+)\)$/);
  if (rel) {
    const [origin, ...exprs] = split(rel[1]!, /\s/);
    const o = resolve(origin!, scope);
    const lab = oklabOfRgb(o);
    return fromOklab(exprs.map((e) => channel(e, lab, scope)) as Oklab, o[3]);
  }
  const relLch = v.match(/^oklch\(from\s+([\s\S]+)\)$/);
  if (relLch) {
    const [origin, ...exprs] = split(relLch[1]!, /\s/);
    const o = resolve(origin!, scope);
    const [L, A, B] = oklabOfRgb(o);
    const hue = (Math.atan2(B, A) * 180) / Math.PI;
    const [l, c, h] = exprs.map((e) => channel(e, [L, Math.hypot(A, B), hue < 0 ? hue + 360 : hue], scope, 'lch')) as Oklab;
    return fromOklab([l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)], o[3]);
  }
  const lch = v.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/);
  if (lch) {
    const [l, c, h] = [Number(lch[1]), Number(lch[2]), (Number(lch[3]) * Math.PI) / 180];
    return fromOklab([l, c * Math.cos(h), c * Math.sin(h)], lch[4] === undefined ? 1 : Number(lch[4]));
  }
  const m = v.match(/^color-mix\(in srgb,\s*([\s\S]+?)\s+(var\((?:[^()]|\([^()]*\))*\)|[\d.]+%),\s*([\s\S]+)\)$/);
  if (m) return mix(resolve(m[1]!, scope), percent(m[2]!, scope) / 100, resolve(m[3]!, scope));
  return parse(v);
}

/** A percentage, through var() and its fallback. */
function percent(value: string, scope: Record<string, string>): number {
  const ref = value.trim().match(/^var\((--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/);
  if (!ref) return parseFloat(value);
  const own = scope[ref[1]!];
  if (own !== undefined) return percent(own, scope);
  assert.ok(ref[2], `${ref[1]} is undefined and has no fallback`);
  return percent(ref[2], scope);
}

function oklabOfRgb(c: Rgba): Oklab {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const [r, g, b] = [lin(c[0]), lin(c[1]), lin(c[2])];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** The theme as it stands after applyAccent(hex) wrote its overrides on the root. */
function withAccent(theme: Record<string, string>, accent: string): Record<string, string> {
  const { light, dark: darkInk } = accentInks(accent);
  const hovers = accentHovers(accent);
  const raised = accentRaised(accent);
  return {
    ...theme,
    '--accent': accent,
    '--accent-contrast': contrastOn(accent),
    '--accent-soft': `rgba(${parse(accent).slice(0, 3).join(', ')}, 0.14)`,
    ...(light ? { '--accent-ink-light': light } : {}),
    ...(darkInk ? { '--accent-ink-dark': darkInk } : {}),
    ...(hovers.light ? { '--accent-hover-light': hovers.light } : {}),
    ...(hovers.dark ? { '--accent-hover-dark': hovers.dark } : {}),
    ...(raised.light ? { '--accent-raised-light': raised.light } : {}),
    ...(raised.dark ? { '--accent-raised-dark': raised.dark } : {}),
  };
}

const CUSTOM_ACCENTS = ['#FFFF00', '#0000FF', '#777777', '#FAFAFA', '#050505'];
// What the colour picker can hand in: twelve hues at low, mid and high chroma
// on four lightness steps, and a run of greys, mid-grey included.
const SWEEP = [
  ...[0.45, 0.6, 0.75, 0.9].flatMap((l) =>
    [0.02, 0.08, 0.2].flatMap((c) => Array.from({ length: 12 }, (_, i) => srgbOf([l, c * Math.cos((i * Math.PI) / 6), c * Math.sin((i * Math.PI) / 6)]))),
  ),
  ...['#222222', '#555555', '#6B6B6B', '#777777', '#7B7B7B', '#888888', '#999999', '#BBBBBB', '#DDDDDD'],
];

const ALL_ACCENTS = [...ACCENTS.map((a) => [a.name, a.hex] as const), ...CUSTOM_ACCENTS.map((h) => [`custom ${h}`, h] as const)];

// Each colour pair a rule in tokens.css sets on one element: its text colour on
// its own fill.
const RULE_PAIRS = [
  ...new Set(
    [...bare.matchAll(/\{([^{}]*)\}/g)].flatMap(([, body]) => {
      const ink = body!.match(/(?<![\w-])color:\s*var\((--[\w-]+)\)\s*;/);
      const fill = body!.match(/background(?:-color)?:\s*var\((--[\w-]+)\)\s*;/);
      return ink && fill ? [`${ink[1]} ${fill[1]}`] : [];
    }),
  ),
]
  // The tile's ink is computed for each brand in the app, not a token pair.
  .filter((p) => !p.startsWith('--tile-ink'))
  // A glyph is a shape and not text, and keeps the accent clean on light.
  .filter((p) => !p.startsWith('--accent-glyph'))
  .map((p) => p.split(' ') as [string, string]);

// Text that stands on a ground rather than a fill of its own.
const GROUND_PAIRS: [string, string][] = [
  ...['--stone-ground', '--stone-surface', '--stone-surface2', '--stone-surface3'].flatMap((g) => [
    ['--stone-text', g] as [string, string],
    ['--stone-text-sub', g] as [string, string],
  ]),
  ['--stone-text-muted', '--stone-ground'],
  ['--stone-text-muted', '--stone-surface'],
  ['--sidebar-text', '--stone-sidebar'],
  ['--accent-ink', '--stone-ground'],
  ['--accent-ink', '--stone-sidebar'],
  ['--accent-ink', '--stone-surface'],
  ['--accent-ink', '--stone-surface2'],
  ...['--stone-text', '--stone-text-sub', '--stone-text-muted', '--accent-ink'].map((ink) => [ink, '--surface-overlay'] as [string, string]),
  ['--accent-contrast', '--accent-hover'],
  ...['info', 'ok', 'fail', 'warn', 'neutral'].flatMap((s) => [
    [`--status-${s}-text`, '--stone-surface'] as [string, string],
    [`--status-${s}-text`, `--status-${s}-bg`] as [string, string],
  ]),
  ...FIELD_GROUNDS.map((g) => ['--field-placeholder', g] as [string, string]),
  ...['ok', 'fail', 'warn'].map((s) => [`--status-${s}-text`, `--status-${s}-wash-hover`] as [string, string]),
  ['--stone-text', '--selection'],
  ['--stone-text-sub', '--selection'],
  // A notice's words, and the reason under an unavailable notice's title, on each notice wash.
  ...['--status-ok-bg-soft', '--status-warn-bg-soft', '--status-fail-bg-soft', '--status-neutral-bg'].flatMap((wash) => [
    ['--stone-text', wash] as [string, string],
    ['--stone-text-sub', wash] as [string, string],
  ]),
  ...['--field-rest', '--field-hover', '--field-focus', '--field-invalid', '--field-invalid-focus'].flatMap((g) => [
    ['--stone-text', g] as [string, string],
    ['--field-placeholder', g] as [string, string],
  ]),
];

// A state's pill and its button lay a translucent wash under the state's words,
// so they read only as well as the ground beneath: the page, a card, a well or
// what floats over the page, and without cards a well a step lower on the light
// ramp. The button's wash deepens under the pointer.
const WASH_GROUNDS = ['--stone-ground', '--stone-surface', '--stone-surface2', '--surface-overlay'];
const STATE_WASHES: [string, string][] = [
  ...['info', 'ok', 'fail', 'warn', 'neutral'].map((s) => [`--status-${s}-text`, `--status-${s}-bg`] as [string, string]),
  ...['ok', 'fail', 'warn'].flatMap((s) => [
    [`--status-${s}-text`, `--status-${s}-wash`] as [string, string],
    [`--status-${s}-text`, `--status-${s}-wash-hover`] as [string, string],
  ]),
];

test('the stylesheet sets text on its own fill in more than a dozen ways', () => {
  assert.ok(RULE_PAIRS.length > 12, RULE_PAIRS.join(' '));
});

/** The ratio of `ink` on `fill`, a translucent fill laid over the card first. */
function pairRatio(ink: string, fill: string, scope: Record<string, string>): number {
  const card = resolve('var(--stone-surface)', scope);
  const ground = parse(over(resolve(`var(${fill})`, scope), card));
  return contrastRatio(over(resolve(`var(${ink})`, scope), ground), hex(ground));
}

// Where a field stands: on the page, on a card, in a well or in a window.
const FIELD_STANDS = ['--stone-ground', '--stone-surface', '--stone-surface2', '--surface-overlay'];

test('on light a focused field takes a wash of the accent, which shows on a white card', () => {
  const focus = (accent: string) => over(resolve('var(--field-focus)', withAccent(THEMES.light!, accent)), NAMED.white!);
  assert.equal(focus('#FCC419'), '#fff7df');
  assert.equal(focus('#339AF0'), '#e2f1fd');
});

test('on dark a focused field takes its brightest step whatever the accent', () => {
  for (const accent of ['#FCC419', '#339AF0']) {
    assert.deepEqual(resolve('var(--field-focus)', withAccent(THEMES.dark!, accent)), [255, 255, 255, 0.13]);
  }
});

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`the text and the placeholder of a focused field reach 4.5:1 wherever a field stands under every accent on ${themeName}`, () => {
    const misses = [...ACCENTS.map((a) => a.hex), ...CUSTOM_ACCENTS, ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      return FIELD_STANDS.flatMap((g) => {
        const fill = parse(over(resolve('var(--field-focus)', scope), resolve(`var(${g})`, scope)));
        return ['--stone-text', '--field-placeholder']
          .map((ink) => [ink, contrastRatio(over(resolve(`var(${ink})`, scope), fill), hex(fill))] as const)
          .filter(([, r]) => r < MIN_TEXT_CONTRAST)
          .map(([ink, r]) => `${accent} ${ink} on ${g}: ${r.toFixed(2)}:1`);
      });
    });
    assert.deepEqual([...new Set(misses)], []);
  });
}

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`every text pair the components use reaches 4.5:1 for ${SWEEP.length} picked accents on ${themeName}`, () => {
    const misses = SWEEP.flatMap((accent) => {
      const scope = withAccent(theme, accent);
      return [...RULE_PAIRS, ...GROUND_PAIRS]
        .map(([ink, fill]) => [ink, fill, pairRatio(ink, fill, scope)] as const)
        .filter(([, , r]) => r < MIN_TEXT_CONTRAST)
        .map(([ink, fill, r]) => `${accent} ${ink} on ${fill}: ${r.toFixed(2)}:1`);
    });
    assert.deepEqual([...new Set(misses)], []);
  });

  for (const { name: accentName, hex: accent } of ACCENTS) {
    test(`every text pair the components use reaches 4.5:1 for ${accentName} on ${themeName}`, () => {
      const scope = withAccent(theme, accent);
      const misses = [...RULE_PAIRS, ...GROUND_PAIRS]
        .map(([ink, fill]) => [ink, fill, pairRatio(ink, fill, scope)] as const)
        .filter(([, , r]) => r < MIN_TEXT_CONTRAST)
        .map(([ink, fill, r]) => `${ink} on ${fill}: ${r.toFixed(2)}:1`);
      assert.deepEqual(misses, []);
    });
  }

  for (const [accentName, accent] of ALL_ACCENTS) {
    test(`the focus ring for ${accentName} reaches 3:1 on every ground of ${themeName}`, () => {
      const scope = withAccent(theme, accent);
      const ring = resolve('var(--focus-ring)', scope);
      for (const g of RING_GROUNDS) {
        const ground = resolve(`var(${g})`, scope);
        const r = contrastRatio(over(ring, ground), hex(ground));
        assert.ok(r >= MIN_GRAPHIC_CONTRAST, `${g} ${hex(ground)}: ${r.toFixed(2)}:1`);
      }
      assert.equal(ring[3], 1, 'the ring is opaque');
    });
  }

  for (const [strength, override] of Object.entries(STRENGTHS)) {
    test(`every text pair reaches 4.5:1 and the ring 3:1 for each preset tone under each preset accent at ${strength} strength on ${themeName}`, () => {
      const misses = ACCENTS.flatMap(({ hex: accent }) =>
        ACCENTS.flatMap(({ name: toneName, hex: tone }) => {
          const scope = { ...withAccent(theme, accent), ...override, '--tone': tone };
          const ring = resolve('var(--focus-ring)', scope);
          return [
            ...[...RULE_PAIRS, ...GROUND_PAIRS]
              .map(([ink, fill]) => [ink, fill, pairRatio(ink, fill, scope)] as const)
              .filter(([, , r]) => r < MIN_TEXT_CONTRAST)
              .map(([ink, fill, r]) => `${accent} on ${toneName}: ${ink} on ${fill} ${r.toFixed(2)}:1`),
            ...RING_GROUNDS.map((g) => [g, resolve(`var(${g})`, scope)] as const)
              .filter(([, ground]) => contrastRatio(over(ring, ground), hex(ground)) < MIN_GRAPHIC_CONTRAST)
              .map(([g]) => `${accent} on ${toneName}: ring on ${g}`),
          ];
        }),
      );
      assert.deepEqual([...new Set(misses)], []);
    });
  }

  test(`a state's words read at 4.5:1 on its pill and its button, resting and lit, over the page, a card, a well and a window for every accent and tone on ${themeName}`, () => {
    const flatWell = (/OLED/.test(themeName) ? flatOledCard : flatCard)['--stone-surface2']!;
    const scopes = [
      ...[...ACCENTS.map((a) => a.hex), ...SWEEP].map((accent) => [accent, withAccent(theme, accent)] as const),
      ...Object.entries(STRENGTHS).flatMap(([strength, override]) =>
        ACCENTS.flatMap(({ hex: accent }) =>
          ACCENTS.map(({ name: tone, hex }) => [`${accent} on ${tone} at ${strength}`, { ...withAccent(theme, accent), ...override, '--tone': hex }] as const),
        ),
      ),
    ];
    const misses = scopes.flatMap(([what, scope]) => {
      const grounds = [...WASH_GROUNDS.map((g) => [g, resolve(`var(${g})`, scope)] as const), ['a well without cards', resolve(flatWell, scope)] as const];
      return STATE_WASHES.flatMap(([ink, fill]) =>
        grounds.flatMap(([g, ground]) => {
          const wash = parse(over(resolve(`var(${fill})`, scope), ground));
          const r = contrastRatio(over(resolve(`var(${ink})`, scope), wash), hex(wash));
          return r < MIN_TEXT_CONTRAST ? [`${what}: ${ink} on ${fill} over ${g} ${r.toFixed(3)}:1`] : [];
        }),
      );
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });

  if (themeName.endsWith('more contrast')) {
    for (const { name: accentName, hex: accent } of ACCENTS) {
      test(`the text ramp and the ink reach 7:1 on the page and a card for ${accentName} on ${themeName}`, () => {
        const scope = withAccent(theme, accent);
        const misses = MORE_TEXT.flatMap((ink) => ['--stone-ground', '--stone-surface'].map((g) => [ink, g, pairRatio(ink, g, scope)] as const))
          .filter(([, , r]) => r < AAA)
          .map(([ink, g, r]) => `${ink} on ${g}: ${r.toFixed(2)}:1`);
        assert.deepEqual(misses, []);
      });
    }

    test(`a border reads at 3:1 on the card and the page on ${themeName}`, () => {
      for (const g of ['--stone-ground', '--stone-surface']) assert.ok(pairRatio('--stone-border', g, theme) >= MIN_GRAPHIC_CONTRAST, g);
    });
  }

  test(`a rainbow position's ring reads at 3:1 and its glyph as clean as its fill on ${themeName}`, () => {
    RAINBOW.forEach((hue, i) => {
      const scope = { ...theme, ...hueVars(i), [`--rb-${i}`]: hue };
      const ring = resolve('var(--item-hue-ring)', scope);
      for (const g of RING_GROUNDS) {
        const ground = resolve(`var(${g})`, scope);
        const r = contrastRatio(over(ring, ground), hex(ground));
        assert.ok(r >= MIN_GRAPHIC_CONTRAST, `position ${i} on ${g} ${hex(ground)}: ${r.toFixed(2)}:1`);
      }
      assert.equal(ring[3], 1, `position ${i} is opaque`);
      const glyph = hex(resolve('var(--item-hue-glyph)', scope));
      if (themeName === 'light') return assert.equal(glyph.toUpperCase(), darkenTo(hue, GLYPH_LIGHTNESS.light));
      const card = hex(resolve('var(--stone-surface)', scope));
      assert.ok(contrastRatio(glyph, card) >= MIN_TEXT_CONTRAST, `position ${i} glyph on the card`);
    });
  });
}

// A selection is the accent's fill under its ink (rule 3), and in reactive mode
// a strip that owns one hue rests it on the muted grey until the strip is
// reached.
const SELECTED = ['.glim-sel .glim-sel-seg.glim-active', '.glim-sel-tile.glim-active', '.glim-nav-row.glim-active', '.glim-tree-row[aria-selected="true"]'];

test('every selection is the accent fill under the fill\'s ink, and hovers to the accent button\'s step', () => {
  for (const selector of SELECTED) {
    assert.equal(rule(selector)['background-color'], 'var(--accent)', selector);
    assert.equal(rule(selector).color, 'var(--accent-contrast)', selector);
  }
  for (const selector of ['.glim-sel .glim-sel-seg.glim-active:not(:disabled):hover', '.glim-sel-tile.glim-active:hover', '.glim-nav-row.glim-active:hover']) {
    assert.equal(rule(selector)['background-color'], 'var(--accent-hover)', selector);
  }
});

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`a selection stands apart from every ground it lies on for every preset on ${themeName}`, () => {
    for (const { name, hex: accent } of ACCENTS) {
      const scope = withAccent(theme, accent);
      const fill = hex(resolve('var(--accent)', scope));
      for (const ground of ['--stone-sidebar', '--stone-surface', '--stone-surface2', '--stone-surface3']) {
        const r = contrastRatio(fill, hex(resolve(`var(${ground})`, scope)));
        assert.ok(r >= MIN_HOVER_STEP, `${name} on ${ground}: ${r.toFixed(3)}:1`);
      }
    }
  });

  test(`a rainbow position's selection reads its ink at 4.5:1 on its hue on ${themeName}`, () => {
    const position = block('[data-rainbow] .glim-hue', '--accent');
    RAINBOW.forEach((hue, i) => {
      const scope = { ...theme, ...hueVars(i), [`--rb-${i}`]: hue, [`--rb-ink-${i}`]: contrastOn(hue), '--accent': position['--accent']!, '--accent-contrast': position['--accent-contrast']! };
      const r = contrastRatio(hex(resolve('var(--accent-contrast)', scope)), hex(resolve('var(--accent)', scope)));
      assert.ok(r >= MIN_TEXT_CONTRAST, `position ${i}: ${r.toFixed(2)}:1`);
    });
  });

  test(`reactive rests a selection on the muted grey, its ink still at 4.5:1, on ${themeName}`, () => {
    const rest = block("[data-rainbow='reactive'] .glim-hue", '--accent-contrast');
    const scope = { ...theme, '--rest-fill': rest['--accent']!, '--rest-ink': rest['--accent-contrast']! };
    const r = contrastRatio(hex(resolve('var(--rest-ink)', scope)), hex(resolve('var(--rest-fill)', scope)));
    assert.ok(r >= MIN_TEXT_CONTRAST, `${r.toFixed(2)}:1`);
  });
}

test('a glyph keeps the accent clean on the light theme and takes the ink on the dark ones and on the contrast step', () => {
  for (const { hex: accent } of ACCENTS) {
    const on = (theme: Record<string, string>, token: string) => hex(resolve(`var(${token})`, withAccent(theme, accent))).toUpperCase();
    assert.equal(on(THEMES.light!, '--accent-glyph'), accent.toUpperCase());
    assert.equal(on(THEMES.dark!, '--accent-glyph'), on(THEMES.dark!, '--accent-ink'));
    const step = { ...THEMES.light!, ...more };
    assert.equal(on(step, '--accent-glyph'), on(step, '--accent-ink'));
  }
});

test('a near-white accent still leaves a glyph to see on the light card', () => {
  const glyph = hex(resolve('var(--accent-glyph)', withAccent(THEMES.light!, '#FFFFFF')));
  assert.ok(contrastRatio(glyph, '#ffffff') > 1.4, glyph);
});

test('every preset reads at nearly the same contrast as ink on the light card', () => {
  const ratios = ACCENTS.map((a) => contrastRatio(hex(resolve('var(--accent-ink)', withAccent(THEMES.light!, a.hex))), '#ffffff'));
  assert.ok(Math.max(...ratios) - Math.min(...ratios) < 1, ratios.map((r) => r.toFixed(2)).join(' '));
});

test('every placeholder colour in the stylesheet is the placeholder token', () => {
  const colours = [...css.matchAll(/::placeholder[^{]*\{([^}]*)\}/g)].flatMap((m) => [...m[1]!.matchAll(/(?<![\w-])color:\s*([^;]+);/g)]);
  assert.ok(colours.length > 0);
  for (const [decl, value] of colours) assert.equal(value, 'var(--field-placeholder)', decl);
});

test('data-contrast="more" asks for the same step as the system setting', () => {
  assert.deepEqual(block(':root[data-contrast="more"],\n:root[data-contrast="more"] [data-theme]', '--ink-l-light'), more);
});

// The one ground anything takes under the pointer (rule 21): a small step darker than
// surface3 in lightness, and the grounds it lifts an element off.
const HOVER_STEP = '--stone-surface3';
const HOVER_GROUNDS = ['--stone-surface', '--stone-surface2', '--surface-overlay'] as const;

const chroma = ([, a, b]: Oklab) => Math.hypot(a, b);
const hueGap = ([, a1, b1]: Oklab, [, a2, b2]: Oklab) => {
  const d = Math.abs(Math.atan2(b1, a1) - Math.atan2(b2, a2)) * (180 / Math.PI);
  return Math.min(d, 360 - d);
};
const labOf = (token: string, scope: Record<string, string>) => oklabOfRgb(resolve(`var(${token})`, scope));

/** The declarations of the rule whose selector is exactly `selector`. */
function rule(selector: string): Record<string, string> {
  const start = bare.indexOf(`${selector} {`);
  assert.ok(start >= 0, `no rule ${selector}`);
  const body = bare.slice(start + selector.length + 2, bare.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
}

// What a button, a row and a tile on a card's surfaces each declare under the
// pointer. A dropdown entry fills with the accent instead.
const HOVERED = {
  'a quiet button': rule(':is(.glim-btn-neutral, .glim-btn-subtle):not(:disabled):is(:hover, :focus-visible)')['background-color'],
  'a navigation row': rule('.glim-nav-row:not(.glim-active):hover')['background-color'],
  'a tile': rule('.glim-sel-tile:not(.glim-active):hover')['background-color'],
};

for (const [themeName, theme] of Object.entries(THEMES)) {
  for (const { name: accentName, hex: accent } of ACCENTS) {
    test(`the hover sits a small step darker than surface3 in ${accentName}'s hue on ${themeName}`, () => {
      const scope = withAccent(theme, accent);
      const lab = labOf('--hover', scope);
      const step = labOf(HOVER_STEP, scope)[0] - lab[0];
      assert.ok(step >= 0 && step <= 0.025, `lightness ${lab[0].toFixed(3)}`);
      assert.ok(chroma(lab) >= 0.02, `chroma ${chroma(lab).toFixed(3)}`);
      assert.ok(hueGap(lab, oklabOfRgb(parse(accent))) <= 6, `hue ${hueGap(lab, oklabOfRgb(parse(accent))).toFixed(1)} degrees off`);
    });
  }

  test(`a grey accent leaves the hover on surface3's grey on ${themeName}`, () => {
    assert.ok(chroma(labOf('--hover', withAccent(theme, '#777777'))) < 0.005);
  });

  test(`a button, a row and a tile light up in the same colour for ${SWEEP.length} picked accents on ${themeName}`, () => {
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = { ...withAccent(theme, accent), '--btn-tint': 'var(--accent-glyph-lit)' };
      const colours = Object.entries(HOVERED).map(([what, ground]) => [what, hex(resolve(ground!, scope))] as const);
      return colours.filter(([, c]) => c !== colours[0]![1]).map(([what, c]) => `${accent} ${what} ${c}, not ${colours[0]![1]}`);
    });
    assert.deepEqual(misses, []);
  });

  test(`the hover never takes the colour of the ground it lifts from for ${SWEEP.length} picked accents on ${themeName}`, () => {
    const misses = SWEEP.flatMap((accent) => {
      const scope = withAccent(theme, accent);
      return HOVER_GROUNDS.map((ground) => [ground, pairRatio('--hover', ground, scope)] as const)
        .filter(([, r]) => r < 1.08)
        .map(([ground, r]) => `${accent} on ${ground}: ${r.toFixed(2)}:1`);
    });
    assert.deepEqual(misses, []);
  });

  test(`the text and the secondary text read at 4.5:1 on the hover for ${SWEEP.length} picked accents on ${themeName}`, () => {
    const misses = SWEEP.flatMap((accent) => {
      const scope = withAccent(theme, accent);
      return ['--hover', '--hover-raised'].flatMap((hover) =>
        ['--stone-text', '--stone-text-sub'].map((ink) => [ink, pairRatio(ink, hover, scope)] as const)
          .filter(([, r]) => r < MIN_TEXT_CONTRAST)
          .map(([ink, r]) => `${accent} ${ink} on ${hover}: ${r.toFixed(2)}:1`),
      );
    });
    assert.deepEqual(misses, []);
  });

  test(`a glyph that lights up reads at 3:1 on the hover and on the accent's wash for ${SWEEP.length} picked accents on ${themeName}`, () => {
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      return ['--hover', '--hover-raised', '--accent-soft']
        .map((ground) => [ground, pairRatio('--accent-glyph-lit', ground, scope)] as const)
        .filter(([, r]) => r < MIN_GRAPHIC_CONTRAST)
        .map(([ground, r]) => `${accent} on ${ground}: ${r.toFixed(2)}:1`);
    });
    assert.deepEqual(misses, []);
  });

  test(`a rainbow position's hover takes its hue on ${themeName}`, () => {
    const position = block('[data-rainbow] .glim-hue', '--accent');
    RAINBOW.forEach((hue, i) => {
      const scope = { ...theme, ...hueVars(i), [`--rb-${i}`]: hue, '--accent': position['--accent']! };
      assert.ok(hueGap(labOf('--hover', scope), oklabOfRgb(parse(hue))) <= 6, `position ${i}`);
    });
  });
}

/** A selector list split at its top-level commas. */
const members = (list: string) => {
  const out = [''];
  let depth = 0;
  for (const ch of list) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) out.push('');
    else out[out.length - 1] += ch;
  }
  return out.map((s) => s.trim().replace(/\s+/g, ' '));
};

/** The fill the last rule with `selector` in its list gives, as the cascade would. */
const fillOf = (selector: string) => {
  let fill: string | undefined;
  for (const [, list, body] of bare.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    if (!members(list!).includes(selector)) continue;
    const declared = body!.match(/background(?:-color)?\s*:\s*([^;]+);/)?.[1]?.trim();
    // The forced-colours block paints with the system's colours, which no theme sees.
    if (declared && !/^[A-Z]/.test(declared)) fill = declared;
  }
  assert.ok(fill, `no fill for ${selector}`);
  return fill;
};

// Every control the pointer lights, the selector that lights it, the fill it
// rests on (undefined where it rests on the ground itself) and that ground.
const HOVERABLE: [string, string, string | undefined, string][] = [
  ['an accent button', '.glim-btn--accent:not(:disabled):hover', 'var(--accent)', '--stone-surface'],
  ['a neutral button', '.glim-btn-neutral:not(:disabled):is(:hover, :focus-visible)', 'var(--stone-surface3)', '--stone-surface'],
  ['a quiet button', ':is(.glim-btn-neutral, .glim-btn-subtle):not(:disabled):is(:hover, :focus-visible)', 'var(--stone-surface2)', '--stone-surface'],
  ['a quiet button in a connection row or a sub-card with cards', ':is(:where(:root:not([data-layout="flat"])) .glim-subcard, .glim-connection) .glim-btn-subtle:not(:disabled):is(:hover, :focus-visible)', 'var(--stone-surface3)', '--stone-surface2'],
  ...[['an ok button', 'ok', 'ok'], ['a danger button', 'danger', 'fail'], ['a warn button', 'warn', 'warn']].flatMap(([what, tone, state]) =>
    WASH_GROUNDS.map((g) => [`${what} over ${g}`, `.glim-btn--${tone}:not(:disabled):hover`, `var(--status-${state}-wash)`, g] as [string, string, string | undefined, string]),
  ),
  ['a segment in the groove', '.glim-sel--well .glim-sel-seg:not(.glim-active):not(:disabled):hover', undefined, '--stone-surface3'],
  ['a segment of a bare strip', '.glim-sel--chip .glim-sel-seg:not(.glim-active):not(:disabled):hover', 'var(--stone-surface2)', '--stone-surface'],
  ['a segment of a sliding strip', '.glim-sel--chip:has(> .glim-sel-thumb) .glim-sel-seg:not(.glim-active):not(:disabled):hover', undefined, '--stone-surface3'],
  ['a segment of a bare strip in a sub-card with cards', ':where(:root:not([data-layout="flat"])) .glim-subcard .glim-sel--chip .glim-sel-seg:not(.glim-active):not(:disabled):hover', 'var(--stone-surface3)', '--stone-surface2'],
  ['a tile', '.glim-sel-tile:not(.glim-active):hover', 'var(--tile-rest)', '--stone-surface'],
  ['a tile in a well or a sub-card with cards', ':is(:where(:root:not([data-layout="flat"])) .glim-subcard, .glim-well) .glim-sel-tile:not(.glim-active):hover', 'var(--stone-surface3)', '--stone-surface2'],
  ['a navigation row', '.glim-nav-row:not(.glim-active):hover', undefined, '--stone-sidebar'],
  ['a menu entry', '.glim-menu-item:not(:disabled):is(:hover, [aria-expanded="true"])', undefined, '--surface-overlay'],
  ['a dropdown option', '.glim-select-item[data-highlighted]:not([data-disabled])', undefined, '--surface-overlay'],
  ['a menu bar entry', '.glim-menubar-item:hover:not([aria-expanded="true"])', undefined, '--stone-surface'],
  ['a list row', '.glim-list-row:is(:hover, :focus-within)', undefined, '--stone-surface'],
  ["a list row's quiet action on the lit row", '.glim-list-row:is(:hover, :focus-within) > :is(.glim-list-row-actions, .glim-list-row-end) .glim-btn-subtle:not(:disabled):is(:hover, :focus-visible)', 'var(--hover-raised)', '--hover'],
  ['a table row', '.glim-list-tr:hover > td', undefined, '--stone-surface'],
  ['a tree row', '.glim-tree-row:not([aria-selected="true"]):hover', undefined, '--stone-surface'],
  ['a tree row in a well', '.glim-well .glim-tree-row:not([aria-selected="true"]):hover', undefined, '--stone-surface2'],
  ['a page button', '.glim-page:hover', 'var(--stone-surface2)', '--stone-surface'],
  ['a page button in a well or a sub-card with cards', ':is(.glim-well, :where(:root:not([data-layout="flat"])) .glim-subcard) .glim-page:hover', 'var(--stone-surface3)', '--stone-surface2'],
  ['a step', '.glim-steps-trigger:hover', undefined, '--stone-surface'],
  ['a step in a well or a sub-card with cards', ':is(.glim-well, :where(:root:not([data-layout="flat"])) .glim-subcard) .glim-steps-trigger:hover', undefined, '--stone-surface2'],
  ['a disclosure', '.glim-disclosure-trigger:hover', undefined, '--stone-surface'],
  ['a disclosure in a well or a sub-card with cards', ':is(.glim-well, :where(:root:not([data-layout="flat"])) .glim-subcard) .glim-disclosure-trigger:hover', undefined, '--stone-surface2'],
  ['a checkbox', '.glim-checkbox:hover', undefined, '--stone-surface'],
  ['a permission', '.glim-permission:hover', undefined, '--stone-surface'],
  ['a sort header', ':is(.glim-list-sort, .glim-list-filter):hover', undefined, '--stone-surface'],
  ['a day', '.glim-date-cell:hover', undefined, '--surface-overlay'],
  ['today', '.glim-date-cell[data-today]:hover', 'var(--hover)', '--surface-overlay'],
  ['a date step', ':is(.glim-date-step, button.glim-date-title):hover', undefined, '--surface-overlay'],
];

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`every control the pointer lights moves its fill a visible step on ${themeName}`, () => {
    const lit = HOVERABLE.map(([what, selector, rest, ground]) => [what, fillOf(selector), rest, ground] as const);
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      const card = resolve('var(--stone-surface)', scope);
      return lit.flatMap(([what, hovered, rest, ground]) => {
        const under = parse(over(resolve(`var(${ground})`, scope), card));
        const at = (fill: string | undefined) => (fill === undefined ? hex(under) : over(resolve(fill, scope), under));
        const r = contrastRatio(at(rest), at(hovered));
        return r < MIN_HOVER_STEP ? [`${accent} ${what}: ${r.toFixed(3)}:1`] : [];
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}

// What floats over the page on a ground of its own and holds a button: a toast,
// a popover, a hover card and a floating panel. A window stands on the card's
// step and joins them only where a row lights up.
const OVERLAY = ':is(.glim-toast-card, .glim-popover, .glim-hovercard, .glim-fpanel)';
const FLOATING = ':is(.glim-modal-card, .glim-toast-card, .glim-popover, .glim-hovercard, .glim-fpanel)';
const ENABLED = ':not(:disabled, [aria-disabled="true"])';

// Where a quiet button steps up off a filled ground, the rule outweighs
// .glim-btn:disabled, so it has to leave a disabled button to the shared wash.
test('a quiet button that steps up off its ground leaves a disabled one on the disabled wash', () => {
  const lifts = [...bare.matchAll(/([^{};]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => /background(?:-color)?\s*:/.test(body!))
    .flatMap(([, list]) => members(list!))
    .filter((m) => / \.glim-btn--subtle(?::not\([^()]*\))?$/.test(m));
  assert.ok(lifts.length >= 2, lifts.join(' '));
  assert.deepEqual(lifts.filter((m) => !m.endsWith(ENABLED)), []);
});

// What rests on a quiet fill of its own over the page, the selector that fills
// it and the one that lights it.
const BARE_STRIP = '.glim-sel--chip:not(:has(> .glim-sel-thumb))';
const QUIET_OVER_PAGE: [string, string, string][] = [
  ['a quiet button', `${OVERLAY} .glim-btn--subtle${ENABLED}`, `${OVERLAY} .glim-btn-subtle:not(:disabled):is(:hover, :focus-visible)`],
  ["a bare strip's segment", `${OVERLAY} ${BARE_STRIP} .glim-sel-seg:not(.glim-active)`, `${OVERLAY} ${BARE_STRIP} .glim-sel-seg:not(.glim-active):not(:disabled):hover`],
];

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`a quiet button and a bare strip's segment stand a visible step off a toast or a popover and light one more on ${themeName}`, () => {
    const fills = QUIET_OVER_PAGE.map(([what, rest, lit]) => [what, fillOf(rest), fillOf(lit)] as const);
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      const ground = resolve('var(--surface-overlay)', scope);
      const at = (fill: string) => over(resolve(fill, scope), ground);
      return fills.flatMap(([what, rest, lit]) => {
        const steps: [string, string, string][] = [
          [`${what} at rest`, hex(ground), at(rest)],
          [`${what} under the pointer`, at(rest), at(lit)],
        ];
        return steps.flatMap(([step, a, b]) => {
          const r = contrastRatio(a, b);
          return r < MIN_HOVER_STEP ? [`${accent} ${step}: ${r.toFixed(3)}:1`] : [];
        });
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`a neutral badge and the outline of a role that is off stand a visible step off an instance card in its panel on ${themeName}`, () => {
    const outline = css.match(/\.glim-panel\) \.glim-instance \.glim-role-toggle\[data-state="off"\] \{\s*box-shadow: inset 0 0 0 1px (.*);/)?.[1];
    assert.ok(outline, 'no outline for a role that is off');
    const badge = fillOf('.glim-instance-badges .glim-badge--neutral');
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = { ...withAccent(theme, accent), '--pill-ground': 'var(--stone-surface3)' };
      const ground = resolve('var(--stone-surface2)', scope);
      return [['the badge', badge], ['the outline', outline]].flatMap(([what, colour]) => {
        const r = contrastRatio(over(resolve(colour!, scope), ground), hex(ground));
        return r < MIN_HOVER_STEP ? [`${accent} ${what}: ${r.toFixed(3)}:1`] : [];
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}

// A well over the page takes a fill of its own, and what rests or lights up in
// it keeps the steps it has in a well on a card.
const IN_A_WELL = HOVERABLE.filter(([what]) => what.includes('in a well'));

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`a well stands a visible step off a toast or a popover, and what it holds keeps a visible step on ${themeName}`, () => {
    const well = fillOf(`${OVERLAY} .glim-well`);
    const lit = IN_A_WELL.map(([what, selector, rest]) => [what, fillOf(selector), rest] as const);
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      const overlay = resolve('var(--surface-overlay)', scope);
      const ground = parse(over(resolve(well, scope), overlay));
      const at = (fill: string | undefined) => (fill === undefined ? hex(ground) : over(resolve(fill, scope), ground));
      const steps: [string, string, string][] = [
        ['the well', hex(overlay), hex(ground)],
        ...lit.flatMap(([what, hovered, rest]): [string, string, string][] => [
          ...(rest === undefined ? [] : [[`${what} at rest`, hex(ground), at(rest)] as [string, string, string]]),
          [`${what} under the pointer`, at(rest), at(hovered)],
        ]),
      ];
      return steps.flatMap(([what, a, b]) => {
        const r = contrastRatio(a, b);
        return r < MIN_HOVER_STEP ? [`${accent} ${what}: ${r.toFixed(3)}:1`] : [];
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}

// What rests on surface2 on a card and takes a fill of its own over the page:
// the selector that fills it, the ink it carries with the contrast that ink
// needs, and the selector that lights it where it answers the pointer.
const OVER_PAGE = ':where(.glim-toast-card, .glim-popover, .glim-hovercard, .glim-fpanel)';
const FILLS_OVER_PAGE: [string, string, string, number, string?][] = [
  ['a README tile', `${OVER_PAGE} .glim-readme-btn`, 'var(--stone-text)', MIN_TEXT_CONTRAST],
  ['a page button', `${OVER_PAGE} .glim-page`, 'var(--stone-text)', MIN_TEXT_CONTRAST, `${OVER_PAGE} .glim-page:hover`],
  ['a neutral badge', `${OVER_PAGE} .glim-badge--neutral`, 'var(--stone-text-sub)', MIN_TEXT_CONTRAST],
  ['the giving well', `${OVER_PAGE} .glim-give-well`, 'var(--status-warn-text)', MIN_TEXT_CONTRAST],
  ['a coin', `${OVER_PAGE} .glim-give-coin`, 'var(--stone-text-sub)', MIN_TEXT_CONTRAST, '.glim-give-coin:not(.glim-active, .glim-brand-tile):hover'],
  ['a phrase word', `${OVER_PAGE} .glim-phrase-words li`, 'var(--stone-text-muted)', MIN_TEXT_CONTRAST],
  ["a quiet meter's track", `${OVER_PAGE} .glim-meter-track--quiet`, 'var(--stone-text-muted)', MIN_GRAPHIC_CONTRAST],
  ["a hover card's picture", `${OVER_PAGE} .glim-hovercard-media`, 'var(--stone-text-sub)', MIN_GRAPHIC_CONTRAST],
  ['the recovery codes', `${OVER_PAGE} .glim-signin-tile-codes`, 'var(--stone-text)', MIN_TEXT_CONTRAST],
  ["a finished step's disc", `${OVER_PAGE} .glim-steps-indicator[data-complete]`, 'var(--accent-ink)', MIN_GRAPHIC_CONTRAST],
  ['a skeleton block', `${OVER_PAGE} .glim-skeleton-block`, 'var(--stone-text)', MIN_TEXT_CONTRAST],
  ['a signature pad', `${OVER_PAGE} .glim-signature-pad`, 'var(--stone-text)', MIN_GRAPHIC_CONTRAST],
];

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`what rests on surface2 on a card stands a visible step off a toast or a popover, keeps its ink and lights a visible step on ${themeName}`, () => {
    const fills: [string, string, string, number, string | undefined][] = [
      ...FILLS_OVER_PAGE.map(([what, rest, ink, need, lit]) => [what, fillOf(rest), ink, need, lit && fillOf(lit)] as [string, string, string, number, string | undefined]),
      ['a pill', block(OVER_PAGE, '--pill-ground')['--pill-ground']!, 'var(--stone-text-sub)', MIN_TEXT_CONTRAST, undefined],
    ];
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      const overlay = resolve('var(--surface-overlay)', scope);
      return fills.flatMap(([what, rest, ink, need, lit]) => {
        const ground = over(resolve(rest, scope), overlay);
        const out: string[] = [];
        const off = contrastRatio(hex(overlay), ground);
        if (off < MIN_HOVER_STEP) out.push(`${accent} ${what} off the overlay: ${off.toFixed(3)}:1`);
        const read = contrastRatio(ground, over(resolve(ink, scope), parse(ground)));
        if (read < need) out.push(`${accent} ${what}'s ink: ${read.toFixed(2)}:1`);
        if (lit) {
          const step = contrastRatio(ground, over(resolve(lit, scope), overlay));
          if (step < MIN_HOVER_STEP) out.push(`${accent} ${what} under the pointer: ${step.toFixed(3)}:1`);
        }
        return out;
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}

// The colours a brand mark's resting drawing paints with on the dark ramp,
// leaving out what a mask or a clip path only uses to say which parts show.
const darkPaints = (svg: string) =>
  [
    ...svg
      .replace(/<(mask|clipPath)\b.*?<\/\1>/gs, '')
      .replace(/light-dark\(([^,()]+), ([^,()]+)\)/g, '$2')
      .matchAll(/(?:fill|stroke|stop-color)(?:="|:)(?:var\(--mark-(?:ink|cut), )?(#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|white|black)/g),
  ].map(([, c]) => ({ white: '#ffffff', black: '#000000' })[c!] ?? (c!.length === 4 ? '#' + [...c!.slice(1)].map((x) => x + x).join('') : c!));

const MARKS_AT_REST = [CAPTCHA_MARKS, DOWNLOAD_MARKS, IDENTITY_MARKS, MCP_MARKS, OFFICE_MARKS, REGISTRY_MARKS, SERVICE_MARKS, STORAGE_MARKS, TRANSFER_MARKS, VPN_MARKS].flatMap((set) =>
  Object.entries(set).map(([id, mark]) => [id, darkPaints(mark.svg)] as const),
);

for (const themeName of ['dark', 'OLED']) {
  test(`every brand mark keeps 3:1 on a resting README tile over the page on ${themeName}`, () => {
    const tile = fillOf(`${OVER_PAGE} .glim-readme-btn`);
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(THEMES[themeName]!, accent);
      const ground = over(resolve(tile, scope), resolve('var(--surface-overlay)', scope));
      return MARKS_AT_REST.flatMap(([id, paints]) => {
        const best = Math.max(...paints.map((c) => contrastRatio(c, ground)));
        return paints.length && best < MIN_GRAPHIC_CONTRAST ? [`${accent} ${id}: ${best.toFixed(2)}:1`] : [];
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}

// The selectors that fill a list row's More button in a window or over the page
// and the action beside it, at rest, on the lit row and under the pointer.
const LIT_ROW = '.glim-list-row:is(:hover, :focus-within)';
const MORE_IN_WINDOW: Record<string, [string, string]> = {
  'at rest in a window': ['.glim-modal-card .glim-list-row-more', '.glim-btn--subtle'],
  'at rest over the page': [`${OVERLAY} .glim-list-row-more`, `${OVERLAY} .glim-btn--subtle${ENABLED}`],
  'on the lit row': [`${FLOATING} ${LIT_ROW} .glim-list-row-more`, `${LIT_ROW} > .glim-list-row-end > .glim-btn-subtle:not(:disabled, :hover, :focus-visible)`],
  'under the pointer': [
    `${FLOATING} ${LIT_ROW} .glim-list-row-more:is(:hover, :focus-visible)`,
    `${LIT_ROW} > :is(.glim-list-row-actions, .glim-list-row-end) .glim-btn-subtle:not(:disabled):is(:hover, :focus-visible)`,
  ],
};

test("a list row's More button wears the fill of the action beside it in a window", () => {
  for (const [state, [more, action]] of Object.entries(MORE_IN_WINDOW)) assert.equal(fillOf(more), fillOf(action), state);
});

const MORE_GROUNDS: [string, string, string][] = [
  ['in a window', '--stone-surface', 'at rest in a window'],
  ['over the page', '--surface-overlay', 'at rest over the page'],
];

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`a list row's More button stands a visible step off what holds it and off the lit row on ${themeName}`, () => {
    const lit = fillOf(MORE_IN_WINDOW['on the lit row']![0]);
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      const steps: [string, string, string][] = MORE_GROUNDS.flatMap(([where, token, state]) => {
        const ground = resolve(`var(${token})`, scope);
        const row = parse(over(resolve('var(--hover)', scope), ground));
        return [
          [`at rest ${where}`, hex(ground), over(resolve(fillOf(MORE_IN_WINDOW[state]![0]), scope), ground)],
          [`on the lit row ${where}`, hex(row), over(resolve(lit, scope), row)],
        ] as [string, string, string][];
      });
      return steps.flatMap(([what, a, b]) => {
        const r = contrastRatio(a, b);
        return r < MIN_HOVER_STEP ? [`${accent} ${what}: ${r.toFixed(3)}:1`] : [];
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`a rainbow position's quiet action on the lit row fills a visible step off --hover-raised, its glyph at 4.5:1, on ${themeName}`, () => {
    const position = block('[data-rainbow] .glim-hue', '--accent');
    const lit = fillOf(MORE_IN_WINDOW['under the pointer']![1]);
    const misses = RAINBOW.flatMap((hue, i) => {
      const scope = {
        ...theme,
        ...hueVars(i),
        // What applyRainbow() writes on the root for the position.
        [`--rb-${i}`]: hue,
        [`--rb-ink-${i}`]: contrastOn(hue),
        [`--rb-raised-${i}`]: raisedCss(hue),
        '--accent': position['--accent']!,
        '--accent-contrast': position['--accent-contrast']!,
        '--accent-raised': position['--accent-raised']!,
      };
      const fill = hex(resolve(lit, scope));
      const step = contrastRatio(hex(resolve('var(--hover-raised)', scope)), fill);
      const ink = contrastRatio(hex(resolve('var(--accent-contrast)', scope)), fill);
      return [
        ...(step < MIN_HOVER_STEP ? [`position ${i} ${hue}: ${step.toFixed(3)}:1 off --hover-raised`] : []),
        ...(ink < MIN_TEXT_CONTRAST ? [`position ${i} ${hue}: its glyph at ${ink.toFixed(2)}:1`] : []),
      ];
    });
    assert.deepEqual(misses, []);
  });
}

// The ground, the surfaces and the text ramp: OKLCH lightness steps that take
// a faint tint in the accent's hue, never more chroma than a stone shows.
const STONE = [
  '--stone-ground', '--stone-sidebar', '--stone-surface', '--stone-surface2', '--stone-surface3',
  '--stone-hover-raised', '--stone-border', '--toggle-off', '--stone-text', '--stone-text-sub', '--stone-text-muted',
  '--sidebar-text', '--field-placeholder',
];
const STONE_CHROMA = 0.011;

test('every stone step is written relative to the ground tone', () => {
  for (const name of STONE) assert.match(themed[name]!, /^light-dark\(oklch\(from var\(--tone\) /, name);
});

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`the stone takes the accent's hue and stays near grey on ${themeName}`, () => {
    const misses = [...ACCENTS.map((a) => a.hex), ...CUSTOM_ACCENTS].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      const tint = oklabOfRgb(parse(accent));
      return STONE.flatMap((name) => {
        const lab = labOf(name, scope);
        // Eight bits a channel move a colour this grey by up to 0.002 in chroma.
        if (chroma(lab) > STONE_CHROMA + 0.002) return [`${accent} ${name} chroma ${chroma(lab).toFixed(4)}`];
        if (chroma(tint) > 0.08 && chroma(lab) > 0.006 && hueGap(lab, tint) > 25) return [`${accent} ${name} ${hueGap(lab, tint).toFixed(0)} degrees off`];
        return [];
      });
    });
    assert.deepEqual(misses, []);
  });

  test(`a grey accent leaves the stone grey on ${themeName}`, () => {
    for (const name of STONE) assert.ok(chroma(labOf(name, withAccent(theme, '#777777'))) < 0.003, name);
  });
}

// On OLED's black no shadow shows, so a card's own ground is all that sets it
// off the page.
const MIN_OLED_CARD_STEP = 1.2;

for (const themeName of ['OLED', 'OLED with more contrast']) {
  test(`a card and the rail stand a visible step off the black, and the steps above keep their order, on ${themeName}`, () => {
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(THEMES[themeName]!, accent);
      const at = (token: string) => hex(resolve(`var(${token})`, scope));
      const out: string[] = [];
      for (const surface of ['--stone-surface', '--stone-sidebar']) {
        const r = contrastRatio(at(surface), at('--stone-ground'));
        if (r < MIN_OLED_CARD_STEP) out.push(`${accent} ${surface} on the ground: ${r.toFixed(3)}:1`);
      }
      const ladder = ['--stone-surface', '--stone-surface2', '--stone-surface3', '--stone-hover-raised'];
      ladder.slice(1).forEach((upper, k) => {
        const r = contrastRatio(at(upper), at(ladder[k]!));
        if (r < MIN_HOVER_STEP) out.push(`${accent} ${upper} over ${ladder[k]}: ${r.toFixed(3)}:1`);
      });
      return out;
    });
    assert.deepEqual(misses, []);
  });
}

test('an on switch takes its knob from the accent\'s ink, which holds 3:1 on every preset', () => {
  assert.match(css, /\.glim-toggle-track\[aria-checked="true"\] \.glim-toggle-thumb \{[^}]*background-color: var\(--accent-contrast\)/);
  const misses = ACCENTS.map(({ name, hex: accent }) => [name, contrastRatio(contrastOn(accent), accent)] as const)
    .filter(([, r]) => r < MIN_GRAPHIC_CONTRAST)
    .map(([name, r]) => `${name}: ${r.toFixed(2)}:1`);
  assert.deepEqual(misses, []);
});

for (const [themeName, theme] of Object.entries(THEMES)) {
  test(`an off switch holds 3:1 against its knob and the card for every preset on ${themeName}`, () => {
    const misses = ACCENTS.flatMap(({ name, hex: accent }) => {
      const scope = withAccent(theme, accent);
      const track = resolve('var(--toggle-off)', scope);
      return ['--toggle-knob', '--stone-surface']
        .map((g) => [g, contrastRatio(hex(track), hex(resolve(`var(${g})`, scope)))] as const)
        .filter(([, r]) => r < MIN_GRAPHIC_CONTRAST)
        .map(([g, r]) => `${name} ${g}: ${r.toFixed(2)}:1`);
    });
    assert.deepEqual(misses, []);
  });
}

// Without cards a card draws no surface, so what it holds stands on the
// ground, inside the card's own surface2 and the deeper field steps.
const FLAT_CARD = ':where(:root[data-layout="flat"]) :is(.glim-card, .glim-panel)';
const flatCard = block(`  ${FLAT_CARD}`, '--stone-surface2');
const flatOledCard = block('  :where(:root[data-layout="flat"][data-oled]) :is(.glim-card, .glim-panel)', '--stone-surface2');
const flatFields = block(`.glim-well,\n:where(:root:not([data-layout="flat"])) .glim-subcard,\n:where(:root:not([data-layout="flat"]) .glim-panel) .glim-instance,\n${FLAT_CARD}`, '--field-rest');
const FLAT_THEMES = Object.fromEntries(
  Object.entries(THEMES).map(([name, theme]) => [name, { ...theme, ...(/OLED/.test(name) ? flatOledCard : flatCard), ...flatFields }]),
);

for (const [themeName, theme] of Object.entries(FLAT_THEMES)) {
  test(`without cards what rests on a card shows on the ground, hovers a visible step and keeps its words readable on ${themeName}`, () => {
    const misses = [...ACCENTS.map((a) => a.hex), ...SWEEP].flatMap((accent) => {
      const scope = withAccent(theme, accent);
      const ground = resolve('var(--stone-ground)', scope);
      const at = (fill: string) => over(resolve(fill, scope), ground);
      const pairs: [string, string, string, number][] = [
        ['a quiet button at rest', hex(ground), at('var(--stone-surface2)'), MIN_HOVER_STEP],
        ['a field at rest', hex(ground), at('var(--field-rest)'), MIN_HOVER_STEP],
        ['a tile at rest', hex(ground), at('var(--tile-rest)'), MIN_HOVER_STEP],
        ['a quiet button under the pointer', at('var(--stone-surface2)'), at('var(--hover)'), MIN_HOVER_STEP],
        ['a row under the pointer', hex(ground), at('var(--hover)'), MIN_HOVER_STEP],
        ['a tile under the pointer', at('var(--tile-rest)'), at('var(--hover)'), MIN_HOVER_STEP],
        ['muted text on the ground', hex(ground), at('var(--stone-text-muted)'), MIN_TEXT_CONTRAST],
        ['muted text on surface2', at('var(--stone-surface2)'), at('var(--stone-text-muted)'), MIN_TEXT_CONTRAST],
      ];
      return pairs.flatMap(([what, a, b, min]) => {
        const r = contrastRatio(a, b);
        return r < min ? [`${accent} ${what}: ${r.toFixed(3)}:1`] : [];
      });
    });
    assert.deepEqual(misses.slice(0, 20), [], `${misses.length} misses`);
  });
}
