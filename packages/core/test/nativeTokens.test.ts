import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { srgbOf } from '../src/oklab.ts';
import { colours, fontSize, radius, shapes, space } from '../src/tokens.ts';

type Token = { $value: unknown; $extensions?: { 'org.glimstone'?: { dark?: string; modes?: Record<string, unknown> } } };

const dir = new URL('../tokens/', import.meta.url);
const tokens = new Map<string, Token>();
for (const file of readdirSync(dir).filter((f) => f.endsWith('.tokens.json'))) {
  const id = file.replace('.tokens.json', '');
  const group = JSON.parse(readFileSync(new URL(file, dir), 'utf8'))[id];
  for (const [name, t] of Object.entries(group)) if (!name.startsWith('$')) tokens.set(name, t as Token);
}

const camel = (name: string) => name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const nameOf = new Map([...tokens.keys()].map((n) => [camel(n), n]));
const extOf = (name: string) => tokens.get(name)?.$extensions?.['org.glimstone'] ?? {};
const valueOf = (name: string): string => {
  const v = String(tokens.get(name)!.$value);
  const ref = v.match(/^\{[^.}]+\.([^}]+)\}$/);
  return ref ? valueOf(ref[1]!) : v;
};
const pixels = (v: string) => (v === '0' ? 0 : v.endsWith('rem') ? parseFloat(v) * 16 : parseFloat(v));

// The value a plain colour should come out as. A colour worked out from the
// tone is left to the generator and only has to be a plain one.
function expected(value: string): string | null {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toUpperCase();
  const rgba = value.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/);
  if (rgba) return `rgba(${rgba[1]}, ${rgba[2]}, ${rgba[3]}, ${Number(rgba[4])})`;
  const lch = value.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/);
  if (lch) {
    const [l, c, h] = lch.slice(1).map(Number) as [number, number, number];
    const rad = (h * Math.PI) / 180;
    return srgbOf([l, c * Math.cos(rad), c * Math.sin(rad)]);
  }
  return null;
}

test('the three themes carry the colours Flutter gets, each a hex or rgba() string', () => {
  const dart = readFileSync(new URL('../../flutter/lib/src/tokens.g.dart', import.meta.url), 'utf8');
  const flutter = [...dart.split('static const light = GlimTheme(')[1]!.matchAll(/^ {4}(\w+): Color\(/gm)].map((m) => m[1]);
  const keys = Object.keys(colours.light);
  assert.deepEqual(keys, flutter);
  for (const theme of [colours.light, colours.dark, colours.oled]) {
    assert.deepEqual(Object.keys(theme), keys);
    for (const v of Object.values(theme)) assert.match(v, /^(#[0-9A-F]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/);
  }
});

test('every colour matches its token in the light, dark and OLED theme', () => {
  for (const key of Object.keys(colours.light) as (keyof typeof colours.light)[]) {
    const name = nameOf.get(key);
    assert.ok(name, `${key} has no token`);
    const ext = extOf(name);
    const dark = ext.dark ?? valueOf(name);
    const oled = ext.modes?.oled as { dark?: string } | string | undefined;
    const sides: [string, string, string][] = [
      ['light', valueOf(name), colours.light[key]],
      ['dark', dark, colours.dark[key]],
      ['oled', typeof oled === 'string' ? oled : (oled?.dark ?? dark), colours.oled[key]],
    ];
    for (const [theme, source, out] of sides) {
      const want = expected(source);
      if (want) assert.equal(out, want, `${key} in ${theme}`);
    }
  }
});

test('every colour the themes write out as a literal reaches the phone', () => {
  for (const [name, t] of tokens) {
    const ext = t.$extensions?.['org.glimstone'] ?? {};
    if ((ext as { base?: boolean }).base === false || ext.dark === undefined) continue;
    if (expected(String(t.$value)) && expected(ext.dark)) assert.ok(camel(name) in colours.light, name);
  }
});

test('the spacing steps, radii and type sizes are the tokens in pixels', () => {
  assert.deepEqual(
    space,
    Object.fromEntries([...tokens].filter(([n]) => /^space-\d+$/.test(n)).map(([n, t]) => [n.slice(6), pixels(String(t.$value))])),
  );
  for (const part of ['card', 'control', 'pill'] as const) {
    const t = tokens.get(`radius-${part}`)!;
    const modes = extOf(`radius-${part}`).modes as Record<string, string>;
    assert.equal(radius[part], pixels(String(t.$value)));
    assert.equal(shapes.soft[part], radius[part]);
    assert.equal(shapes.round[part], pixels(modes.round!));
    assert.equal(shapes.square[part], pixels(modes.square!));
  }
  for (const [key, size] of Object.entries(fontSize)) assert.equal(size, pixels(valueOf(`text-${key}`)), key);
  assert.equal(fontSize.body, 14);
});
