import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runWindowAction, type WindowAnswer } from '../src/window.ts';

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
