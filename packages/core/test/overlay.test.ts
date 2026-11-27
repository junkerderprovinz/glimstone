import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { anchorName, floatBeside } from '../src/overlay.ts';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');

function dial(selector: string, name: string): string {
  for (let at = CSS.indexOf(`${selector} {`); at >= 0; at = CSS.indexOf(`${selector} {`, at + 1)) {
    const m = CSS.slice(at, CSS.indexOf('}', at)).match(new RegExp(`${name}:\\s*([^;]+);`));
    if (m) return m[1].trim();
  }
  throw new Error(`${selector} declares no ${name}`);
}

test('an anchor name is a dashed ident whatever the id holds', () => {
  assert.equal(anchorName(':r1:'), '--glim-anchor-r1');
  assert.equal(anchorName('v-0-3'), '--glim-anchor-v-0-3');
});

test('every motion level answers the sheet dials, and off does not slide', () => {
  for (const level of [':root', ":root[data-motion='wild']", ":root[data-motion='off']", ":root[data-motion='storm']"]) {
    dial(level, '--motion-sheet-dur');
    dial(level, '--motion-sheet-shift');
  }
  assert.equal(dial(":root[data-motion='off']", '--motion-sheet-shift'), '0');
});

// A page with CSS anchor positioning, a field and the aid that floats beside it.
function floatStub() {
  const listeners = new Map<string, (e: unknown) => void>();
  Object.assign(globalThis, {
    CSS: { supports: () => true },
    document: {
      addEventListener: (type: string, fn: (e: unknown) => void) => listeners.set(type, fn),
      removeEventListener: (type: string) => listeners.delete(type),
    },
  });
  const inField = {};
  const inAid = {};
  let shown = false;
  const style = () => ({ setProperty: () => {}, removeProperty: () => {} });
  const aid = {
    style: style(),
    matches: () => shown,
    showPopover: () => (shown = true),
    hidePopover: () => (shown = false),
    contains: (n: unknown) => n === inAid,
  };
  const field = { style: style(), contains: (n: unknown) => n === inField };
  const send = (type: string, init: Record<string, unknown>) => listeners.get(type)?.(init);
  return { aid: aid as unknown as HTMLElement, field: field as unknown as HTMLElement, inField, inAid, send, shown: () => shown, listening: () => listeners.size };
}

test('a pointer aid floats beside its field and leaves the focus where it is', () => {
  const page = floatStub();
  floatBeside(page.aid, page.field, '--a', () => {});
  assert.equal(page.shown(), true);
});

test('a press outside the field and the aid closes it, a press on either does not', () => {
  const page = floatStub();
  let closed = 0;
  floatBeside(page.aid, page.field, '--a', () => closed++);
  page.send('pointerdown', { target: page.inField });
  page.send('pointerdown', { target: page.inAid });
  assert.equal(closed, 0);
  page.send('pointerdown', { target: {} });
  assert.equal(closed, 1);
});

test('Escape closes a pointer aid, other keys do not', () => {
  const page = floatStub();
  let closed = 0;
  floatBeside(page.aid, page.field, '--a', () => closed++);
  page.send('keydown', { key: 'ArrowUp' });
  page.send('keydown', { key: 'Escape' });
  assert.equal(closed, 1);
});

test('a pointer aid hides and lets go of the page when it is cleaned up', () => {
  const page = floatStub();
  floatBeside(page.aid, page.field, '--a', () => {})();
  assert.equal(page.shown(), false);
  assert.equal(page.listening(), 0);
});
