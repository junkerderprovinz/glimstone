import { test } from 'node:test';
import assert from 'node:assert/strict';

// A page just big enough for the listener: elements that answer closest() for
// the two shapes it asks about, and a document that keeps its listeners.
type Listener = (event: Record<string, unknown>) => void;

class FakeElement {
  classes = new Set<string>();
  classList = {
    add: (c: string) => this.classes.add(c),
    remove: (c: string) => this.classes.delete(c),
    contains: (c: string) => this.classes.has(c),
  };
  parent: FakeElement | null;
  disabled: boolean;
  ariaDisabled: boolean;
  klass: string;
  children: FakeElement[] = [];
  constructor(parent: FakeElement | null = null, disabled = false, ariaDisabled = false, klass = '') {
    this.parent = parent;
    parent?.children.push(this);
    this.disabled = disabled;
    this.ariaDisabled = ariaDisabled;
    this.klass = klass;
  }
  querySelector(selector: string): FakeElement | null {
    return selector === ':disabled' ? (this.children.find((c) => c.disabled) ?? null) : null;
  }
  addEventListener() {}
  removeEventListener() {}
  closest(selector: string): FakeElement | null {
    for (let el: FakeElement | null = this; el; el = el.parent) {
      if (selector.includes(':disabled') && el.disabled) return el;
      if (selector.includes('aria-disabled') && el.ariaDisabled) return el;
      if (selector.startsWith('.') && selector.split(',').some((s) => el!.klass && s.trim() === `.${el!.klass}`)) return el;
    }
    return null;
  }
}

const listeners: Record<string, Listener[]> = {};
(globalThis as Record<string, unknown>).document = {
  addEventListener(type: string, fn: Listener) {
    (listeners[type] ??= []).push(fn);
  },
};
(globalThis as Record<string, unknown>).requestAnimationFrame = (fn: () => void) => {
  fn();
  return 0;
};
(globalThis as Record<string, unknown>).cancelAnimationFrame = () => {};

const { shakeDisabledControls } = await import('../src/disabledShake.ts');
shakeDisabledControls();
shakeDisabledControls();

const fire = (type: string, target: FakeElement, button = 0) => listeners[type]?.forEach((fn) => fn({ target, button }));

test('wires the document once however often it is called', () => {
  assert.equal(listeners.pointerdown?.length, 1);
  assert.equal(listeners.click?.length, 1);
});

test('a press on a disabled button shakes it', () => {
  const button = new FakeElement(null, true);
  const glyph = new FakeElement(button);
  fire('pointerdown', glyph);
  assert.ok(button.classes.has('glim-shake'));
});

test('a control that is only marked disabled shakes on its click, which keys send too', () => {
  const segment = new FakeElement(null, false, true);
  fire('pointerdown', segment);
  assert.ok(!segment.classes.has('glim-shake'));
  fire('click', segment);
  assert.ok(segment.classes.has('glim-shake'));
});

test('a switch shakes together with its words', () => {
  const frame = new FakeElement(null, false, false, 'glim-toggle');
  const track = new FakeElement(frame, true);
  fire('pointerdown', track);
  assert.ok(frame.classes.has('glim-shake'));
  assert.ok(!track.classes.has('glim-shake'));
});

test('the words of a disabled switch shake it too', () => {
  const frame = new FakeElement(null, false, false, 'glim-toggle');
  const words = new FakeElement(frame);
  new FakeElement(frame, true);
  fire('pointerdown', words);
  assert.ok(frame.classes.has('glim-shake'));
});

test('an enabled control and a secondary button press stay still', () => {
  const button = new FakeElement();
  fire('pointerdown', button);
  fire('click', button);
  assert.ok(!button.classes.has('glim-shake'));
  const off = new FakeElement(null, true);
  fire('pointerdown', off, 2);
  assert.ok(!off.classes.has('glim-shake'));
});
