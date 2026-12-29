import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Rule 14 as the stylesheet draws it, outside the contrast step and Windows'
// contrast themes, which give every field an edge.
const source = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function withoutBlocks(css: string, opening: RegExp): string {
  let out = css;
  for (let m = opening.exec(out); m; m = opening.exec(out)) {
    let depth = 0;
    let end = m.index + m[0].length - 1;
    for (; end < out.length; end++) {
      if (out[end] === '{') depth++;
      else if (out[end] === '}' && --depth === 0) break;
    }
    out = out.slice(0, m.index) + out.slice(end + 1);
  }
  return out;
}

const calm = withoutBlocks(
  withoutBlocks(withoutBlocks(source, /@media \(prefers-contrast: more\)\s*\{/), /@media \(forced-colors: active\)\s*\{/),
  /:root\[data-contrast="more"\][^{]*\{/,
);

const rules = [...calm.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  selector: selector!.trim().replace(/\s+/g, ' '),
  body: body!,
}));

const declared = (body: string, property: string) =>
  body.match(new RegExp(`(?<![\\w-])${property}\\s*:\\s*([^;]+);`))?.[1]!.trim();

/** A selector list split at its top-level commas, leaving those inside :is() and :not() alone. */
function selectors(list: string): string[] {
  const parts = [''];
  let depth = 0;
  for (const ch of list) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts.map((s) => s.trim());
}

/** The fill the last rule with exactly this selector sets. */
function fill(selector: string): string | undefined {
  const hits = rules.filter((r) => selectors(r.selector).includes(selector)).map((r) => declared(r.body, 'background(?:-color)?'));
  return hits.filter(Boolean).at(-1);
}

const PICKERS = ['.glim-select-trigger', '.glim-combobox-control'];

test('a select trigger and a combobox draw no edge', () => {
  const edges = rules
    .filter((r) => PICKERS.some((p) => r.selector.includes(p)))
    .flatMap((r) => [declared(r.body, 'border'), declared(r.body, 'border-color')].filter((v) => v && !/^(0|none|transparent)$/.test(v)).map((v) => `${r.selector}: ${v}`));
  assert.deepEqual(edges, []);
});

test('a select trigger and a combobox draw no ring on focus', () => {
  const rings = rules
    .filter((r) => PICKERS.some((p) => r.selector.includes(p)) && /:focus/.test(r.selector))
    .flatMap((r) => [declared(r.body, 'outline')].filter((v) => v && v !== 'none').map((v) => `${r.selector}: ${v}`));
  assert.deepEqual(rings, []);
  assert.equal(declared(rules.find((r) => r.selector.includes('.glim-select-trigger:focus-visible'))!.body, 'outline'), 'none');
});

const FIELDS = ['.glim-input', ...PICKERS];
const WRONG = ':is(.glim-input, .glim-select-trigger, .glim-combobox-control)[aria-invalid="true"]';

test('a text field, a select trigger and a combobox rest, hover and focus on the field steps', () => {
  for (const field of FIELDS) assert.equal(fill(field), 'var(--field-rest)', field);
  assert.equal(fill('.glim-input:focus'), 'var(--field-focus)');
  assert.equal(fill('.glim-select-trigger:focus-visible'), 'var(--field-focus)');
  assert.equal(fill('.glim-combobox-control:focus-within'), 'var(--field-focus)');
  const hover = rules.find((r) => r.selector.includes(':hover:not(:focus, :focus-within') && declared(r.body, 'background-color') === 'var(--field-hover)');
  assert.ok(hover, 'no hover step');
  for (const field of [...FIELDS, ...SHELLS]) assert.ok(hover.selector.includes(field), field);
});

// The fields whose shell is a wrapper around their parts.
const SHELLS = ['.glim-num-wrap:has(> .glim-num-field)', '.glim-tags-control', '.glim-time'];

test('a number field, the tags and a time take a text field\'s shell and its steps', () => {
  for (const shell of SHELLS) {
    const body = rules.filter((r) => r.selector.startsWith(':is(') && r.selector.endsWith(')') && selectors(r.selector.slice(4, -1)).includes(shell)).map((r) => r.body).join(';');
    assert.equal(declared(body, 'background-color'), 'var(--field-rest)', shell);
    assert.equal(declared(body, 'box-shadow'), 'var(--field-sink)', shell);
  }
  const focus = rules.find((r) => r.selector.startsWith(':is(.glim-num-wrap') && r.selector.endsWith(':focus-within'));
  assert.equal(declared(focus!.body, 'background-color'), 'var(--field-focus)');
});

test('a number field and the tags turn red like a text field when what they hold is wrong', () => {
  assert.equal(fill(':is(.glim-num-wrap, .glim-tags-control):has([aria-invalid="true"])'), 'var(--field-invalid)');
});

test('the hex field of a colour picker is a field like any other', () => {
  assert.equal(fill('.glim-picker-hex'), 'var(--field-rest)');
  assert.equal(fill('.glim-picker-hex:focus'), 'var(--field-focus)');
});

test('a field sits a little into its surface and takes the accent ink for its caret', () => {
  for (const field of FIELDS) {
    const body = rules.filter((r) => selectors(r.selector).includes(field)).map((r) => r.body).join(';');
    assert.equal(declared(body, 'box-shadow'), 'var(--field-sink)', field);
    assert.equal(declared(body, 'caret-color'), 'var(--accent-ink)', field);
  }
});

test('in a well and in a sub-card with cards the fields take the field steps declared there, not a fill of their own', () => {
  const nested = rules.find((r) => selectors(r.selector).includes('.glim-well') && /--field-rest/.test(r.body));
  assert.ok(nested, 'no field steps for a well');
  assert.ok(selectors(nested.selector).some((s) => s.startsWith(':where(:root:not([data-layout="flat"])) .glim-subcard')), 'no field steps for a sub-card with cards');
  const own = rules.filter((r) => /\.glim-(well|subcard)\b/.test(r.selector) && FIELDS.some((f) => r.selector.includes(f)) && declared(r.body, 'background(?:-color)?'));
  assert.deepEqual(own.map((r) => r.selector), []);
});

test('an element with a hue of its own declares the focus step again, and leaves a well its deeper steps', () => {
  for (const scope of ['[data-rainbow] .glim-hue', ':root :is(.glim-hue-own, .glim-hue-own .glim-hue)']) {
    const bodies = rules.filter((r) => selectors(r.selector).includes(scope)).map((r) => r.body).join(';');
    assert.match(declared(bodies, '--field-focus') ?? '', /var\(--accent\)/, scope);
    assert.equal(declared(bodies, '--field-rest'), undefined, scope);
  }
});

test('a wrong value washes the field red, a little deeper while it has the keys', () => {
  assert.equal(fill(WRONG), 'var(--field-invalid)');
  assert.equal(fill(`${WRONG}:is(:focus, :focus-within)`), 'var(--field-invalid-focus)');
});

test('a field that turns wrong shakes once, only where motion is wanted', () => {
  const at = source.indexOf(`:root:not([data-motion='off']) ${WRONG} {`);
  assert.ok(at >= 0, 'no shake');
  assert.match(source.slice(source.lastIndexOf('@media', at), at), /^@media \(prefers-reduced-motion: no-preference\)/);
  assert.match(source.slice(at, source.indexOf('}', at)), /animation: glim-shake var\(--motion-shake-dur\)/);
});
