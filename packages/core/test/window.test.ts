import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runWindowAction, stackWindow, type WindowAnswer } from '../src/window.ts';

const tick = () => new Promise(setImmediate);

test('a foot action leaves the window unless it answers false', () => {
  let left = 0;
  runWindowAction({ onClick: () => undefined }, () => left++);
  runWindowAction({}, () => left++);
  runWindowAction({ onClick: () => false }, () => left++);
  assert.equal(left, 2);
});

test('the window waits for the answer of an action that asks', async () => {
  let left = 0;
  let end!: (answer: WindowAnswer) => void;
  const onClick = () => new Promise<WindowAnswer>((done) => (end = done));
  runWindowAction({ ask: {}, onClick }, () => left++);
  await tick();
  assert.equal(left, 0);
  end();
  await tick();
  assert.equal(left, 1);
  runWindowAction({ ask: {}, onClick }, () => left++);
  end(false);
  await tick();
  assert.equal(left, 1);
});

test('an action that does not ask leaves at once, whatever it still does', () => {
  let left = 0;
  runWindowAction({ onClick: () => new Promise<void>(() => {}) }, () => left++);
  assert.equal(left, 1);
});

test('Escape closes a sheet over a window before the window, and a window inside the sheet first', () => {
  let press!: (e: unknown) => void;
  const body = {};
  const card = { parentElement: body } as unknown as HTMLElement;
  let sheets: { contains: (el: unknown) => boolean }[] = [];
  Object.assign(globalThis, {
    document: {
      body,
      addEventListener: (_: string, fn: (e: unknown) => void) => (press = fn),
      removeEventListener: () => {},
      querySelector: () => null,
      querySelectorAll: () => sheets,
    },
  });
  Object.assign(body, { children: [card] });
  let closed = 0;
  const leave = stackWindow(() => card, () => closed++);
  const escape = () => press({ key: 'Escape', preventDefault: () => {} });
  sheets = [{ contains: () => false }];
  escape();
  assert.equal(closed, 0);
  sheets = [{ contains: (el) => el === card }];
  escape();
  assert.equal(closed, 1);
  sheets = [];
  escape();
  assert.equal(closed, 2);
  leave();
});
