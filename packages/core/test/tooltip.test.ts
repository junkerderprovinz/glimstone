import { test } from 'node:test';
import assert from 'node:assert/strict';

// Just enough of a page for wireTooltips: elements with attributes, classes
// and parents, a selector matcher for the shapes it asks about, and listeners
// on the document and the window.
type Listener = (event: Record<string, unknown>) => void;

class FakeElement {
  attrs = new Map<string, string>();
  classes = new Set<string>();
  style: Record<string, string> & { setProperty: (k: string, v: string) => void } = Object.assign(Object.create(null), {
    setProperty(this: Record<string, string>, k: string, v: string) {
      this[k] = v;
    },
  });
  parent: FakeElement | null = null;
  id = '';
  textContent = '';
  offsetWidth = 120;
  offsetHeight = 30;
  tag: string;
  constructor(tag: string) {
    this.tag = tag;
  }
  get className() {
    return [...this.classes].join(' ');
  }
  set className(v: string) {
    this.classes = new Set(v.split(/\s+/).filter(Boolean));
  }
  classList = {
    contains: (c: string) => this.classes.has(c),
    toggle: (c: string, on: boolean) => (on ? this.classes.add(c) : this.classes.delete(c)),
  };
  getAttribute(name: string) {
    return this.attrs.get(name) ?? null;
  }
  setAttribute(name: string, value: string) {
    this.attrs.set(name, value);
  }
  removeAttribute(name: string) {
    this.attrs.delete(name);
  }
  hasAttribute(name: string) {
    return this.attrs.has(name);
  }
  getBoundingClientRect() {
    return { left: 100, top: 100, right: 116, bottom: 116, width: 16, height: 16 };
  }
  contains(node: unknown): boolean {
    for (let n = node as FakeElement | null; n; n = n.parent) if (n === this) return true;
    return false;
  }
  matches(selector: string): boolean {
    return selector.split(',').some((part) => {
      const m = part.trim().match(/^([a-z]*)((?:\[[^\]]+\]|\.[\w-]+)*)$/);
      if (!m) return false;
      if (m[1] && m[1] !== this.tag) return false;
      for (const bit of m[2].match(/\[[^\]]+\]|\.[\w-]+/g) ?? []) {
        if (bit.startsWith('.')) {
          if (!this.classes.has(bit.slice(1))) return false;
          continue;
        }
        const [, name, value] = bit.match(/^\[([\w-]+)(?:="([^"]*)")?\]$/) ?? [];
        if (!this.attrs.has(name)) return false;
        if (value !== undefined && this.attrs.get(name) !== value) return false;
      }
      return true;
    });
  }
  closest(selector: string): FakeElement | null {
    for (let n: FakeElement | null = this; n; n = n.parent) if (n.matches(selector)) return n;
    return null;
  }
  appendChild(child: FakeElement) {
    child.parent = this;
    byId.set(child.id, child);
    return child;
  }
}

const byId = new Map<string, FakeElement>();
const docListeners = new Map<string, Listener[]>();
const winListeners = new Map<string, Listener[]>();
const on = (map: Map<string, Listener[]>) => (type: string, fn: Listener) => map.set(type, [...(map.get(type) ?? []), fn]);
const body = new FakeElement('body');

Object.assign(globalThis, {
  Element: FakeElement,
  Node: FakeElement,
  innerWidth: 1280,
  innerHeight: 800,
  addEventListener: on(winListeners),
  window: { addEventListener: on(winListeners) },
  document: {
    body,
    documentElement: { clientWidth: 1280, clientHeight: 800 },
    getElementById: (id: string) => byId.get(id) ?? null,
    createElement: (tag: string) => new FakeElement(tag),
    addEventListener: on(docListeners),
  },
});

const fire = (type: string, event: Record<string, unknown>) => {
  for (const fn of [...(docListeners.get(type) ?? []), ...(winListeners.get(type) ?? [])]) fn({ type, ...event });
};
const bubbleShown = () => byId.get('glim-bubble')?.style.display === 'block';

const { wireTooltips } = await import('../src/tooltip.ts');
wireTooltips();

const label = new FakeElement('label');
const info = new FakeElement('span');
info.className = 'glim-info-icon';
info.setAttribute('data-tip', 'What this setting does.');
info.parent = label;
const elsewhere = new FakeElement('div');

test('a press on the (i) keeps its bubble open, and moving off it afterwards does too', () => {
  fire('pointerdown', { target: info, pointerType: 'mouse' });
  fire('mouseover', { target: info });
  assert.ok(bubbleShown());
  fire('mouseout', { target: info, relatedTarget: elsewhere });
  assert.ok(bubbleShown());
});

test('a press elsewhere closes the bubble the (i) opened', () => {
  fire('pointerdown', { target: info, pointerType: 'mouse' });
  assert.ok(bubbleShown());
  fire('pointerdown', { target: elsewhere, pointerType: 'mouse' });
  assert.ok(!bubbleShown());
});

test('hovering the (i) opens its bubble, and a press on it leaves it open', () => {
  fire('mouseover', { target: info });
  assert.ok(bubbleShown());
  fire('pointerdown', { target: info, pointerType: 'mouse' });
  assert.ok(bubbleShown());
  fire('keydown', { key: 'Escape' });
  assert.ok(!bubbleShown());
});

test('a press on a control with a tooltip still closes it', () => {
  const button = new FakeElement('button');
  button.setAttribute('data-tip', 'Save');
  fire('keydown', { key: 'Tab' });
  fire('focusin', { target: button });
  assert.ok(bubbleShown());
  fire('pointerdown', { target: button, pointerType: 'mouse' });
  assert.ok(!bubbleShown());
});

test('another trigger the pointer reaches after a press on the (i) is not kept open', () => {
  const button = new FakeElement('button');
  button.setAttribute('data-tip', 'Save');
  fire('pointerdown', { target: info, pointerType: 'mouse' });
  fire('keydown', { key: 'Tab' });
  fire('focusin', { target: button });
  assert.ok(bubbleShown());
  fire('focusout', { target: button, relatedTarget: elsewhere });
  assert.ok(!bubbleShown());
});
