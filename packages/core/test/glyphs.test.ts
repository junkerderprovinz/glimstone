import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

interface Glyph {
  name: string;
  means: string;
  source: string;
  viewBox: string;
  ink: [number, number, number, number];
  svg: string;
}

const dir = new URL('../', import.meta.url);
const glyphs: Glyph[] = JSON.parse(readFileSync(new URL('glyphs.json', dir), 'utf8'));
const listed = readFileSync(new URL('glyphs.md', dir), 'utf8');
const mapped = readFileSync(new URL('glyph-map.md', dir), 'utf8');
const lines: { name: string; source: string }[] = JSON.parse(readFileSync(new URL('glyphs-line.json', dir), 'utf8'));
const language = readFileSync(new URL('../../docs/design-language.md', dir), 'utf8');

test('every glyph has a name of its own', () => {
  assert.equal(new Set(glyphs.map((g) => g.name)).size, glyphs.length);
});

test('a passkey has a glyph of its own, apart from the key', () => {
  const passkey = glyphs.find((g) => g.name === 'IconPasskey');
  assert.ok(passkey);
  assert.notEqual(passkey.svg, glyphs.find((g) => g.name === 'IconKey')!.svg);
  assert.match(mapped, /\| Sign in with a passkey \| `IconPasskey` \|/);
});

test('a passkey is a phone holding the password\'s key, and the fingerprint unlocks', () => {
  const by = (name: string) => glyphs.find((g) => g.name === name)!;
  assert.match(by('IconKey').source, /Font Awesome Free key/);
  assert.match(by('IconPasskey').source, /cellphone/);
  assert.match(by('IconPasskey').source, /Font Awesome Free key/);
  assert.match(by('IconFingerprint').source, /fingerprint-2/);
  assert.match(mapped, /\| Unlock with a fingerprint or face \| `IconFingerprint` \|/);
  assert.match(by('IconKeyRevoke').source, /top right/);
});

test('every glyph is a filled shape, never a stroke', () => {
  for (const g of glyphs) assert.doesNotMatch(g.svg, /stroke="currentColor"/, g.name);
});

// Rule 3 of glyphs.md: the viewBox is the measured ink, squared off and centred.
test("every viewBox is the square around the glyph's ink", () => {
  for (const g of glyphs) {
    const [x, y, w, h] = g.viewBox.split(' ').map(Number);
    const [ix, iy, iw, ih] = g.ink;
    const side = Math.max(iw, ih);
    const near = (a: number, b: number) => Math.abs(a - b) < 0.02;
    assert.ok(near(w, side) && near(h, side) && near(x, ix + iw / 2 - side / 2) && near(y, iy + ih / 2 - side / 2), g.name);
  }
});

test('a server, a laptop and a desktop stand beside the phone and the browser', () => {
  for (const name of ['IconServer', 'IconLaptop', 'IconDesktop']) {
    const g = glyphs.find((x) => x.name === name);
    assert.ok(g, name);
    assert.match(g.svg, /fill="currentColor"/);
    assert.ok(listed.includes(`| \`${name}\` | ${g.means} |`), `${name} in glyphs.md`);
    assert.ok(mapped.includes(`| ${g.means} | \`${name}\` |`), `${name} in glyph-map.md`);
  }
});

test('a note is a filled sheet on the 14-unit grid with a line drawing of its own', () => {
  const g = glyphs.find((x) => x.name === 'IconNote');
  assert.ok(g, 'IconNote');
  assert.equal(g.viewBox, '0 0 14 14');
  assert.deepEqual(g.ink, [0, 0, 14, 14]);
  assert.match(g.svg, /fill="currentColor"/);
  assert.ok(listed.includes(`| \`IconNote\` | ${g.means} |`), 'IconNote in glyphs.md');
  assert.ok(mapped.includes(`| ${g.means} | \`IconNote\` |`), 'IconNote in glyph-map.md');
  assert.ok(lines.some((x) => x.name === 'IconNote'), 'IconNote in glyphs-line.json');
  assert.ok(language.includes('| `IconNote` | note, comment, annotate | notiz, kommentar, anmerken |'), 'IconNote in the caption table');
});

test('an NVMe drive is a filled M.2 stick beside the hard disk, with a line drawing of its own', () => {
  const g = glyphs.find((x) => x.name === 'IconNvme');
  assert.ok(g, 'IconNvme');
  assert.equal(g.viewBox, '0 0 14 14');
  assert.deepEqual(g.ink, [0, 3.5, 14, 7]);
  assert.match(g.svg, /fill="currentColor"/);
  assert.equal(glyphs.findIndex((x) => x.name === 'IconNvme'), glyphs.findIndex((x) => x.name === 'IconLocal') + 1);
  assert.ok(listed.includes(`| \`IconNvme\` | ${g.means} |`), 'IconNvme in glyphs.md');
  assert.ok(mapped.includes(`| ${g.means} | \`IconNvme\` |`), 'IconNvme in glyph-map.md');
  const line = lines.find((x) => x.name === 'IconNvme');
  assert.equal(line?.source, 'Drawn for GlimStone');
});

test('resume and the list view stand beside their neighbours, in both styles and in the caption table', () => {
  for (const [name, after, line, row] of [
    ['IconResume', 'IconPause', 'Lucide step-forward', '| `IconResume` | resume, resume all | fortsetzen, alle fortsetzen |'],
    ['IconViewList', 'IconViewAdvanced', 'Lucide list', '| `IconViewList` | jobs | aufträge |'],
  ]) {
    const i = glyphs.findIndex((x) => x.name === name);
    assert.ok(i > 0, name);
    assert.equal(glyphs[i - 1].name, after);
    assert.ok(listed.includes(`| \`${name}\` | ${glyphs[i].means} | Drawn for GlimStone |`), `${name} in glyphs.md`);
    assert.ok(mapped.includes(`| ${glyphs[i].means} | \`${name}\` |`), `${name} in glyph-map.md`);
    assert.equal(lines.find((x) => x.name === name)?.source, line);
    assert.ok(language.includes(row), `${name} in the caption table`);
  }
});

test('a conflict wears its own glyph beside compare, apart from keeping both', () => {
  const i = glyphs.findIndex((x) => x.name === 'IconConflict');
  assert.ok(i > 0);
  assert.equal(glyphs[i - 1].name, 'IconCompare');
  assert.equal(glyphs[i + 1].name, 'IconKeepBoth');
  assert.notEqual(glyphs[i].svg, glyphs[i + 1].svg);
  assert.ok(listed.includes(`| \`IconConflict\` | ${glyphs[i].means} | Drawn for GlimStone |`));
  assert.ok(mapped.includes(`| ${glyphs[i].means} | \`IconConflict\` |`));
  assert.equal(lines.find((x) => x.name === 'IconConflict')?.source, 'Drawn for GlimStone');
  assert.ok(language.includes('**A conflict wears `IconConflict`.**'));
});
