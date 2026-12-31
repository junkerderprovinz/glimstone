import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const vanilla = new URL('../vanilla/', import.meta.url);
const sheets = [new URL('../tokens.css', import.meta.url), ...readdirSync(vanilla).filter((f) => f.endsWith('.css')).map((f) => new URL(f, vanilla))];

/** `text` cut wherever `at` matches outside brackets. */
function cut(text: string, at: RegExp): string[] {
  const parts = [''];
  let depth = 0;
  for (const ch of text) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (depth === 0 && at.test(ch)) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** The compound without its :not() and :has(), which name what it is not or what is in it. */
function own(compound: string): string {
  let kept = '';
  let depth = 0;
  let skip = -1;
  for (let i = 0; i < compound.length; i++) {
    if (skip < 0 && /^:(?:not|has)\(/.test(compound.slice(i))) skip = depth;
    if (compound[i] === '(') depth++;
    if (skip < 0) kept += compound[i];
    if (compound[i] === ')' && --depth === skip) skip = -1;
  }
  return kept;
}

// Chromium keeps no note of which elements a subject such as `*` or
// `:not(.a)` could be. With a :has() on an ancestor it restyles everything
// under that ancestor for each element added anywhere inside.
test('a rule that asks an ancestor with :has() names the elements it styles', () => {
  const found: string[] = [];
  for (const sheet of sheets) {
    const css = readFileSync(sheet, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, list] of css.matchAll(/([^{};]+)\{/g)) {
      if (list!.trim().startsWith('@')) continue;
      for (const selector of cut(list!, /,/)) {
        const compounds = cut(selector, /[\s>+~]/);
        const subject = compounds.pop()!;
        if (compounds.some((c) => c.includes(':has(')) && !/[.#[]|^[a-z]/i.test(own(subject))) found.push(selector.replace(/\s+/g, ' '));
      }
    }
  }
  assert.deepEqual(found, []);
});
