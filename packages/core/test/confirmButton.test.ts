import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONFIRM_ARMED_MS, CONFIRM_BUTTON_TEXT, confirmLabel, confirmName, confirmPress, pressConfirm, watchArmed, type ConfirmPhase } from '../src/confirmButton.ts';
import { componentText } from '../src/componentTexts.ts';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

class Node extends EventTarget {
  children: Node[] = [];
  ownerDocument?: Node;
  constructor(ownerDocument?: Node) {
    super();
    this.ownerDocument = ownerDocument;
  }
  contains(other: unknown): boolean {
    return other === this || this.children.some((c) => c.contains(other));
  }
}

function setup() {
  const doc = new Node();
  const root = new Node(doc);
  const button = new Node(doc);
  root.children.push(button);
  const outside = new Node(doc);
  let disarmed = 0;
  const stop = watchArmed(root as unknown as HTMLElement, () => disarmed++);
  return { doc, root, button, outside, stop, count: () => disarmed };
}

function event(type: string, init: Record<string, unknown> = {}): Event {
  const e = new Event(type, { bubbles: true });
  for (const [key, value] of Object.entries(init)) Object.defineProperty(e, key, { value });
  return e;
}

test('the first press arms the button and the second one does it', () => {
  assert.deepEqual(confirmPress(false), { armed: true, fire: false });
  assert.deepEqual(confirmPress(true), { armed: false, fire: true });
});

test('the second press runs the action, and the question stays until its promise settles', async () => {
  const phases: ConfirmPhase[] = [];
  const set = (phase: ConfirmPhase) => void phases.push(phase);
  let end!: () => void;
  const work = () => new Promise<void>((done) => (end = done));
  pressConfirm('rest', work, set);
  assert.deepEqual(phases, ['asking']);
  pressConfirm('asking', work, set);
  assert.deepEqual(phases, ['asking', 'running']);
  pressConfirm('running', () => assert.fail('a press while it runs does nothing'), set);
  end();
  await new Promise(setImmediate);
  assert.deepEqual(phases, ['asking', 'running', 'done']);
});

test('the button keeps its resting size for the question', () => {
  const set: Record<string, string> = {};
  const button = { style: { setProperty: (name: string, value: string) => void (set[name] = value) } };
  const root = { querySelector: () => button } as unknown as HTMLElement;
  Object.assign(globalThis, { getComputedStyle: () => ({ width: '220px', height: '36px' }) });
  pressConfirm('rest', () => undefined, () => {}, root);
  assert.deepEqual(set, { '--confirm-rest-w': '220px', '--confirm-rest-h': '36px' });
  assert.match(CSS, /\.glim-confirm-button\.glim-confirm-button--armed \{\s*min-width: max\(var\(--btn-w-xs\), var\(--confirm-rest-w, 0px\)\);\s*min-height: var\(--confirm-rest-h, 0px\);/);
});

test('an action without a promise is done at once', () => {
  const phases: ConfirmPhase[] = [];
  pressConfirm('asking', () => undefined, (phase) => void phases.push(phase));
  assert.deepEqual(phases, ['done']);
});

test('an armed button falls back by itself once its time runs out', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const s = setup();
    mock.timers.tick(CONFIRM_ARMED_MS - 1);
    assert.equal(s.count(), 0);
    mock.timers.tick(1);
    assert.equal(s.count(), 1);
  } finally {
    mock.timers.reset();
  }
});

test('Escape on an armed button disarms it and goes no further', () => {
  const s = setup();
  const e = event('keydown', { key: 'Escape' });
  s.root.dispatchEvent(e);
  assert.equal(s.count(), 1);
  assert.equal(e.cancelBubble, true);
  s.stop();
});

test('another key leaves an armed button armed', () => {
  const s = setup();
  s.root.dispatchEvent(event('keydown', { key: 'Tab' }));
  assert.equal(s.count(), 0);
  s.stop();
});

test('focus moving away or a press elsewhere disarms it, a press on the button does not', () => {
  const s = setup();
  s.root.dispatchEvent(event('focusout', { relatedTarget: s.button }));
  s.doc.dispatchEvent(event('pointerdown', { target: s.button }));
  assert.equal(s.count(), 0);
  s.root.dispatchEvent(event('focusout', { relatedTarget: s.outside }));
  assert.equal(s.count(), 1);
  s.stop();
  const t = setup();
  t.doc.dispatchEvent(event('pointerdown', { target: t.outside }));
  assert.equal(t.count(), 1);
  t.stop();
});

test('a stopped watch hears nothing more', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const s = setup();
    s.stop();
    s.root.dispatchEvent(event('keydown', { key: 'Escape' }));
    mock.timers.tick(CONFIRM_ARMED_MS);
    assert.equal(s.count(), 0);
  } finally {
    mock.timers.reset();
  }
});

test('the question names the verb, and a question of the caller wins', () => {
  assert.equal(confirmLabel(CONFIRM_BUTTON_TEXT), 'Really delete?');
  assert.equal(confirmLabel(CONFIRM_BUTTON_TEXT, 'wipe'), 'Really wipe it all?');
  assert.equal(confirmLabel(CONFIRM_BUTTON_TEXT, 'remove', 'Really remove the location?'), 'Really remove the location?');
  assert.equal(confirmLabel(componentText('de').confirmButton, 'delete'), 'Wirklich löschen?');
});

test('every language asks each question and says how to confirm', () => {
  for (const lang of ['en', 'de', 'fr', 'ja', 'ar', 'pt-BR']) {
    const t = componentText(lang).confirmButton;
    for (const key of ['delete', 'remove', 'overwrite', 'wipe', 'armed'] as const) assert.ok(t[key].length > 1, `${lang} ${key}`);
  }
});

test('an armed button turns to the solid danger hue, keeps it under the pointer, and drains as its time runs', () => {
  const armed = CSS.match(/\.glim-confirm-button--armed,\s*\.glim-confirm-button--armed:not\(:disabled\):hover \{([^}]*)\}/);
  assert.ok(armed, 'no armed rule');
  assert.match(armed[1]!, /background-color: var\(--status-fail-solid\);/);
  assert.match(CSS, /\.glim-confirm-button \{[^}]*--confirm-button-armed: 4000ms;/);
  assert.equal(CONFIRM_ARMED_MS, 4000);
  assert.match(CSS, /@keyframes glim-confirm-button-drain/);
  const drain = CSS.indexOf("animation: glim-confirm-button-drain var(--confirm-button-armed) linear forwards");
  assert.ok(drain > 0, 'no drain');
  const head = CSS.lastIndexOf('@media', drain);
  assert.match(CSS.slice(head, head + 60), /prefers-reduced-motion: no-preference/);
});

test('a confirm button does not wear the success pulse, whose class it would share by name', () => {
  for (const file of ['react/src/ConfirmButton.tsx', 'solid/src/ConfirmButton.tsx', 'vue/src/ConfirmButton.vue', 'svelte/src/ConfirmButton.svelte']) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /["' ]glim-confirm["' ]/, file);
    assert.match(source, /glim-confirm-button/, file);
  }
});

test('the draining fill of an armed button moves away from its words in either light', () => {
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  const drain = css.match(/--confirm-button-drain:\s*([^;]+);/);
  assert.ok(drain, 'the drain shade is one token');
  assert.match(drain[1], /^light-dark\(color-mix\(in oklab, var\(--status-fail-solid\), black \d+%\), color-mix\(in oklab, var\(--status-fail-solid\), white \d+%\)\)$/);
  assert.match(css, /linear-gradient\(var\(--confirm-button-drain\), var\(--confirm-button-drain\)\)/);
});

test('a confirm button rests like the buttons around it and turns red only when it asks', () => {
  for (const file of ['react/src/ConfirmButton.tsx', 'solid/src/ConfirmButton.tsx', 'vue/src/ConfirmButton.vue', 'svelte/src/ConfirmButton.svelte']) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    assert.match(source, /tone(?: =|:) "neutral"/, file);
    assert.doesNotMatch(source, /tone="danger"/, file);
  }
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.match(css, /\.glim-confirm-button--armed,\s*\.glim-confirm-button--armed:not\(:disabled\):hover\s*\{\s*background-color: var\(--status-fail-solid\);/);
});

test('a confirm window gives its Confirm the accent of a main button', () => {
  for (const file of ['react/src/ConfirmDialog.tsx', 'solid/src/ConfirmDialog.tsx', 'vue/src/ConfirmDialog.vue', 'svelte/src/ConfirmDialog.svelte']) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    assert.match(source, /<ConfirmButton[^/]*?tone="accent"/, file);
  }
});

test('a button rests as wide as its own words, down to the smallest floor, except as a glyph alone or where its words open on hover', () => {
  assert.match(CSS, /\.glim-confirm-button:not\(\.glim-reactive, \.glim-btn-icon\) \{\s*min-width: var\(--btn-w-xs\);\s*\}/);
});

test('no twin hands its button a stage, so only the question widens it', () => {
  for (const file of ['react/src/ConfirmButton.tsx', 'solid/src/ConfirmButton.tsx', 'vue/src/ConfirmButton.vue', 'svelte/src/ConfirmButton.svelte']) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /:?stage=/, file);
    assert.match(source, /@deprecated[^\n]*\n\s*fit\?: boolean;/, file);
  }
});

test('a named button keeps its name while it asks, after the question', () => {
  assert.equal(confirmName(false, 'Really delete?', 'Delete container nginx-proxy'), 'Delete container nginx-proxy');
  assert.equal(confirmName(true, 'Really delete?', 'Delete container nginx-proxy'), 'Really delete? Delete container nginx-proxy');
  assert.equal(confirmName(true, 'Really delete?'), undefined);
});
