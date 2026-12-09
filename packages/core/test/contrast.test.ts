import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { accentHovers, accentInks, accentRaised, contrastOn, contrastRatio, HOVER_RAISED, MIN_HOVER_STEP, MIN_TEXT_CONTRAST, OVERLAY, STONE } from '../src/contrast.ts';
import { ACCENTS } from '../src/appearance.ts';
import { darkenTo, INK_LIGHTNESS, lightenTo, oklabOf, srgbOf, stoneOf } from '../src/oklab.ts';

const EXTREMES = {
  'near white': '#FAFAFA',
  'near black': '#050505',
  'mid grey': '#777777',
  'saturated blue': '#0000FF',
  yellow: '#FFFF00',
  'the crossover grey': '#7B7B7B',
};

// The grounds accent text sits on, in the stone the accent tints: each ramp's
// page ground and card, and on light a row or panel in surface2 as well, the
// darkest of its grounds.
const LIGHT_GROUNDS = (hex: string) => [stoneOf(hex, 0.975, 0.03, 0.005), stoneOf(hex, ...STONE.lightCard), stoneOf(hex, 0.955, 0.03, 0.005)];
const DARK_GROUNDS = (hex: string) => [stoneOf(hex, 0.175, 0.07, 0.011), stoneOf(hex, ...STONE.darkCard)];
const OLED_GROUNDS = (hex: string) => ['#000000', stoneOf(hex, 0.22, 0.07, 0.011)];

// The stylesheet's own steps, where applyAccent sets nothing.
const lightInk = (hex: string) => accentInks(hex).light ?? darkenTo(hex, INK_LIGHTNESS.light);
const darkInk = (hex: string) => accentInks(hex).dark ?? lightenTo(hex, INK_LIGHTNESS.dark);

test('black on white is 21:1 and a colour on itself is 1:1', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(contrastRatio('#FCC419', '#FCC419'), 1);
});

test('the ratio is the same whichever colour comes first', () => {
  assert.equal(contrastRatio('#1D99F3', '#161616'), contrastRatio('#161616', '#1D99F3'));
});

for (const [name, hex] of Object.entries(EXTREMES)) {
  test(`the ink on a ${name} fill reaches 4.5:1`, () => {
    assert.ok(contrastRatio(contrastOn(hex), hex) >= MIN_TEXT_CONTRAST);
  });

  test(`a ${name} accent reads at 4.5:1 as text on every ramp`, () => {
    for (const g of LIGHT_GROUNDS(hex)) assert.ok(contrastRatio(lightInk(hex), g) >= MIN_TEXT_CONTRAST, `light on ${g}`);
    for (const g of DARK_GROUNDS(hex)) assert.ok(contrastRatio(darkInk(hex), g) >= MIN_TEXT_CONTRAST, `dark on ${g}`);
    for (const g of OLED_GROUNDS(hex)) assert.ok(contrastRatio(darkInk(hex), g) >= MIN_TEXT_CONTRAST, `OLED on ${g}`);
  });
}

test('a light fill takes the near-black ink and a dark one white', () => {
  assert.equal(contrastOn('#FAFAFA'), '#161616');
  assert.equal(contrastOn('#FFFF00'), '#161616');
  assert.equal(contrastOn('#050505'), '#FFFFFF');
  assert.equal(contrastOn('#0000FF'), '#FFFFFF');
});

test('a mid-tone where neither ink reaches 4.5:1 gets a black just dark enough', () => {
  const ink = contrastOn('#7B7B7B');
  assert.notEqual(ink, '#161616');
  assert.notEqual(ink, '#FFFFFF');
  const v = parseInt(ink.slice(1, 3), 16);
  assert.ok(v < 0x16);
  // One step lighter would fall short, so the push went no further than it had to.
  const lighter = '#' + (v + 1).toString(16).padStart(2, '0').repeat(3);
  assert.ok(contrastRatio(lighter, '#7B7B7B') < MIN_TEXT_CONTRAST);
});

test('an accent that already reads keeps the stylesheet ink', () => {
  assert.deepEqual(accentInks('#FCC419'), { light: undefined, dark: undefined });
});

test('the stone contrast.ts measures on is the stone tokens.css paints', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  const step = ([l, share, cap]: readonly [number, number, number]) =>
    `oklch(from var(--tone) ${l} calc(min(calc(c * ${share}), ${cap}) * var(--tone-strength)) h)`;
  assert.ok(css.includes(`--stone-surface: light-dark(${step(STONE.lightCard)}, ${step(STONE.darkCard)});`), 'the card');
  assert.ok(css.includes(`--stone-text: light-dark(${step(STONE.lightText)}, ${step(STONE.darkText)});`), 'the text');
});

test('the stone takes the accent\'s hue and stays grey under a grey accent', () => {
  assert.equal(stoneOf('#777777', 0.235, 0.07, 0.011), stoneOf('#000000', 0.235, 0.07, 0.011));
  assert.notEqual(stoneOf('#1D99F3', 0.235, 0.07, 0.011), stoneOf('#FCC419', 0.235, 0.07, 0.011));
});

test('every colour gets an ink that reads at 4.5:1 on the card, on light surface2 and on its own wash', () => {
  const misses: string[] = [];
  for (let r = 0; r < 256; r += 15) {
    for (let g = 0; g < 256; g += 15) {
      for (let b = 0; b < 256; b += 15) {
        const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
        const wash = (card: string) =>
          '#' + [r, g, b].map((v, i) => {
            const c = parseInt(card.slice(1 + i * 2, 3 + i * 2), 16);
            return Math.round(c + (v - c) * 0.14).toString(16).padStart(2, '0');
          }).join('');
        const [light, dark] = [lightInk(hex), darkInk(hex)];
        const [lightCard, darkCard] = [stoneOf(hex, ...STONE.lightCard), stoneOf(hex, ...STONE.darkCard)];
        for (const [ink, grounds] of [[light, [lightCard, stoneOf(hex, 0.955, 0.03, 0.005), wash(lightCard)]], [dark, [darkCard, wash(darkCard)]]] as const) {
          for (const g of grounds) if (contrastRatio(ink, g) < MIN_TEXT_CONTRAST) misses.push(`${hex} on ${g}`);
        }
      }
    }
  }
  assert.deepEqual(misses, []);
});

test('a hover the ink would not read on steps away from the ink instead', () => {
  const { light, dark } = accentHovers('#777777');
  assert.ok(light);
  assert.ok(contrastRatio(contrastOn('#777777'), light) >= MIN_TEXT_CONTRAST);
  assert.equal(dark, undefined);
});

test('a light accent on the dark ramp, which the step toward the text would barely move, steps toward its ink', () => {
  const { light, dark } = accentHovers('#FCC419');
  assert.equal(light, undefined);
  assert.ok(dark);
  assert.ok(contrastRatio('#FCC419', dark) >= MIN_HOVER_STEP);
  assert.ok(contrastRatio(contrastOn('#FCC419'), dark) >= MIN_TEXT_CONTRAST);
});

test('every preset hovers a visible step on both ramps and keeps its ink', () => {
  for (const a of ACCENTS) {
    for (const hover of Object.values(accentHovers(a.hex))) {
      if (hover === undefined) continue;
      assert.ok(contrastRatio(a.hex, hover) >= MIN_HOVER_STEP, a.name);
      assert.ok(contrastRatio(contrastOn(a.hex), hover) >= MIN_TEXT_CONTRAST, a.name);
    }
  }
});

test('every preset keeps its stylesheet ink on both ramps', () => {
  for (const a of ACCENTS) assert.deepEqual(accentInks(a.hex), { light: undefined, dark: undefined }, a.name);
});

test('every preset fill carries an ink at 4.5:1', () => {
  for (const a of ACCENTS) assert.ok(contrastRatio(contrastOn(a.hex), a.hex) >= MIN_TEXT_CONTRAST, a.name);
});

test('anything but a six-digit hex gets white ink and no override', () => {
  assert.equal(contrastOn('red'), '#FFFFFF');
  assert.deepEqual(accentInks('#FFF'), { light: undefined, dark: undefined });
});

// --hover-raised for an accent as tokens.css paints it, at one ramp's lightness.
const raisedHover = (hex: string, lightness: number) => {
  const [, a, b] = oklabOf(hex);
  return srgbOf([lightness, a * HOVER_RAISED.chroma, b * HOVER_RAISED.chroma]);
};
const lighter = (a: string, b: string) => contrastRatio(a, '#000000') > contrastRatio(b, '#000000');

test('the raised hover contrast.ts measures on is the one tokens.css paints', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  const step = (l: number) => `oklab(from var(--accent) ${l} calc(a * var(--hover-chroma)) calc(b * var(--hover-chroma)))`;
  assert.ok(css.includes(`--hover-chroma: ${HOVER_RAISED.chroma};`), 'the chroma');
  assert.ok(css.includes(`--hover-raised: light-dark(${step(HOVER_RAISED.light)}, ${step(HOVER_RAISED.dark)});`), 'light and dark');
  assert.ok(css.includes(`--hover-raised: light-dark(${step(HOVER_RAISED.light)}, ${step(HOVER_RAISED.oled)});`), 'OLED');
});

test("the menu's ground contrast.ts measures on is the one tokens.css paints", () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  const ground = (l: number) => `--surface-overlay: light-dark(#ffffff, oklch(from var(--tone) ${l} `;
  assert.equal(OVERLAY.light, 1);
  assert.ok(css.includes(ground(OVERLAY.dark)), 'dark');
  assert.ok(css.includes(ground(OVERLAY.oled)), 'OLED');
});

test('Sunflower fills a quiet button a deeper step on the light ramp and keeps its own fill on the dark ones', () => {
  const { light, dark } = accentRaised('#FCC419');
  assert.ok(light);
  assert.ok(lighter('#FCC419', light));
  assert.ok(contrastRatio(light, raisedHover('#FCC419', HOVER_RAISED.light)) >= MIN_HOVER_STEP);
  assert.ok(contrastRatio(contrastOn('#FCC419'), light) >= MIN_TEXT_CONTRAST);
  assert.equal(dark, undefined);
});

test('every other preset fills a quiet button with itself on both ramps', () => {
  for (const a of ACCENTS.filter((a) => a.name !== 'Sunflower')) assert.deepEqual(accentRaised(a.hex), { light: undefined, dark: undefined }, a.name);
});

test("every colour fills a quiet button and a lit menu row a visible step off the raised hover and the menu's ground, the way the ramp goes, and keeps its ink", () => {
  const ramps = [
    ['light', [HOVER_RAISED.light], [OVERLAY.light], false],
    ['dark', [HOVER_RAISED.dark, HOVER_RAISED.oled], [OVERLAY.dark, OVERLAY.oled], true],
  ] as const;
  const misses: string[] = [];
  for (let r = 0; r < 256; r += 15) {
    for (let g = 0; g < 256; g += 15) {
      for (let b = 0; b < 256; b += 15) {
        const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
        const ink = contrastOn(hex);
        const raised = accentRaised(hex);
        for (const [ramp, steps, overlays, up] of ramps) {
          const grounds = [...steps.map((l) => raisedHover(hex, l)), ...overlays.map((l) => srgbOf([l, 0, 0]))];
          const clears = (c: string) => grounds.every((ground) => contrastRatio(c, ground) >= MIN_HOVER_STEP);
          const fill = raised[ramp] ?? hex;
          if (!clears(fill)) misses.push(`${hex} on ${ramp}: ${fill} within a hair of its ground`);
          if (raised[ramp] && clears(hex)) misses.push(`${hex} on ${ramp}: moved though it stood clear`);
          if (raised[ramp] && lighter(fill, hex) !== up) misses.push(`${hex} on ${ramp}: moved against the ramp`);
          if (contrastRatio(ink, fill) < MIN_TEXT_CONTRAST) misses.push(`${hex} on ${ramp}: its ink at ${contrastRatio(ink, fill).toFixed(2)}:1`);
        }
      }
    }
  }
  assert.deepEqual(misses, []);
});
