import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appPasswordReady, createAppPasswordCardFlow, type AppPasswordAnswer, type AppPasswordCardOptions } from '../src/appPasswordCard.ts';

function card(passwordSet: boolean, answer: () => Promise<AppPasswordAnswer> = async () => {}, more: Partial<AppPasswordCardOptions> = {}) {
  const sent: [string, string][] = [];
  const said: [string, string][] = [];
  const flow = createAppPasswordCardFlow(() => ({
    passwordSet,
    onPassword: (current, next) => {
      sent.push([current, next]);
      return answer();
    },
    notify: (m, s) => said.push([s, m]),
    ...more,
  }));
  return { flow, sent, said };
}

test('the first password needs only its two fields to agree', async () => {
  const { flow, sent } = card(false);
  flow.open('set');
  flow.set('next', 'hunter2');
  assert.equal(appPasswordReady(flow.state(), false), false);
  await flow.submit();
  assert.deepEqual(sent, []);
  flow.setConfirmed(true);
  await flow.submit();
  assert.deepEqual(sent, [['', 'hunter2']]);
  assert.equal(flow.state().form, null);
  assert.equal(flow.state().next, '');
});

test('a change needs the current password too', () => {
  const { flow } = card(true);
  flow.open('set');
  flow.set('next', 'hunter2');
  flow.setConfirmed(true);
  assert.equal(appPasswordReady(flow.state(), true), false);
  flow.set('current', 'letmein');
  assert.equal(appPasswordReady(flow.state(), true), true);
});

test('removing sends an empty new password', async () => {
  const { flow, sent } = card(true);
  flow.open('remove');
  assert.equal(appPasswordReady(flow.state(), true), false);
  flow.set('current', 'letmein');
  await flow.submit();
  assert.deepEqual(sent, [['letmein', '']]);
  assert.equal(flow.state().form, null);
});

test('a wrong current password keeps the form and says so until it is typed again', async () => {
  const { flow, said } = card(true, async () => 'wrongPassword');
  flow.open('remove');
  flow.set('current', 'nope');
  await flow.submit();
  assert.equal(flow.state().form, 'remove');
  assert.equal(flow.state().wrong, true);
  assert.deepEqual(flow.state().refusal, { hook: 'app-password', count: 1 });
  assert.deepEqual(said, []);
  flow.set('current', 'nop');
  assert.equal(flow.state().wrong, false);
});

test('any other refusal goes to the toasts and keeps what was typed', async () => {
  const { flow, said } = card(false, () => Promise.reject(new Error('The disk is full.')));
  flow.open('set');
  flow.set('next', 'hunter2');
  flow.setConfirmed(true);
  await flow.submit();
  assert.deepEqual(said, [['fail', 'The disk is full.']]);
  assert.equal(flow.state().next, 'hunter2');
  assert.equal(flow.state().wrong, false);
  assert.equal(flow.state().refusal?.count, 1);
});

test('cancel forgets what was typed', () => {
  const { flow } = card(true);
  flow.open('set');
  flow.set('current', 'letmein');
  flow.set('next', 'hunter2');
  flow.cancel();
  flow.open('set');
  assert.deepEqual([flow.state().current, flow.state().next], ['', '']);
});
