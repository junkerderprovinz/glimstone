import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stoneOf } from '../src/oklab.ts';

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const WITHOUT = '@supports not (color: oklch(from red l c h))';

interface Declaration {
  /** The at-rules around the rule, outermost first. */
  within: string;
  selector: string;
  property: string;
  value: string;
}

const squeeze = (s: string) => s.trim().replace(/\s+/g, ' ');

/** Every declaration of the stylesheet, once for each selector of its rule. */
function declarations(source: string): Declaration[] {
  const found: Declaration[] = [];
  const open: string[] = [];
  let text = '';
  for (const ch of source) {
    if (ch === '{') {
      open.push(squeeze(text));
      text = '';
    } else if (ch === '}' || ch === ';') {
      const at = text.indexOf(':');
      const rule = open.at(-1);
      if (at > 0 && rule && !rule.startsWith('@')) {
        const within = open.slice(0, -1).join(' ');
        for (const selector of rule.split(/,(?![^(]*\))/).map(squeeze)) {
          found.push({ within, selector, property: text.slice(0, at).trim(), value: squeeze(text.slice(at + 1)) });
        }
      }
      if (ch === '}') open.pop();
      text = '';
    } else text += ch;
  }
  return found;
}

const all = declarations(css);
const plain = new Map(
  all.filter((d) => d.within.startsWith(WITHOUT)).map((d) => [[d.within.slice(WITHOUT.length).trim(), d.selector, d.property].join(' | '), d.value]),
);
const relative = all.filter((d) => /\(from /.test(d.value));
const key = (d: Declaration) => [d.within, d.selector, d.property].join(' | ');

test('every colour mixed from another has a plain one for browsers without relative colours', () => {
  assert.ok(relative.length > 50);
  assert.deepEqual(relative.filter((d) => !plain.has(key(d))).map(key), []);
  assert.deepEqual([...plain.values()].filter((v) => v.includes('(from ')), []);
});

test("the plain stone is the default accent's", () => {
  const accent = all.find((d) => d.selector === ':root' && d.property === '--accent')!.value;
  const step = /oklch\(from var\(--tone\) ([\d.]+) calc\(min\(calc\(c \* ([\d.]+)\), ([\d.]+)\) \* var\(--tone-strength\)\) h\)/g;
  for (const d of relative.filter((r) => r.value.includes('var(--tone)'))) {
    const painted = d.value.replace(step, (_, l, share, cap) => stoneOf(accent, +l, +share, +cap).toLowerCase());
    assert.equal(plain.get(key(d)), painted, key(d));
  }
});
