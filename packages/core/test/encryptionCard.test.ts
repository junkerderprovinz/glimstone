import { test } from 'node:test';
import assert from 'node:assert/strict';
import { componentText } from '../src/componentTexts.ts';
import { lockShackle } from '../src/autoBackupCard.ts';
import { createEncryptionCardFlow, encryptionBand, encryptionPasswordError, encryptionCodesFile, encryptionCodesLeft, encryptionCodesWords, ENCRYPTION_CARD_TEXT as text, type EncryptionCardOptions } from '../src/encryptionCard.ts';

const CODES = ['7K2M9-QW4XR', 'H3T8N-PZ6CV'];

function card(more: Partial<EncryptionCardOptions> = {}) {
  const said: [string, string][] = [];
  const saved: [string, string][] = [];
  const flow = createEncryptionCardFlow(() => ({
    text,
    app: 'Bravo',
    onNewCodes: async () => CODES,
    onDownload: (name, content) => saved.push([name, content]),
    notify: (m, s) => said.push([s, m]),
    ...more,
  }));
  return { flow, said, saved };
}

test('the band says whether everything is encrypted', () => {
  assert.deepEqual(encryptionBand({ sealed: true, readable: false, codes: 0 }, true, text, 'Bravo'), { title: 'Everything is encrypted', line: text.onLine, tone: 'accent', shackle: lockShackle(true) });
  const readable = encryptionBand({ sealed: true, readable: true, codes: 0 }, true, text, 'Bravo');
  assert.equal(readable.title, text.readable);
  assert.equal(readable.tone, 'warn');
  assert.equal(readable.shackle, lockShackle(false));
  assert.match(readable.line, /Bravo/);
});

test('without encryption the band asks for a password, or for one sign-in with the password that is set', () => {
  const off = { sealed: false, readable: false, codes: 0 };
  const none = encryptionBand(off, false, text, 'Bravo');
  const waiting = encryptionBand(off, true, text, 'Bravo');
  assert.deepEqual([none.title, none.tone, waiting.title, waiting.tone], [text.off, 'warn', text.off, 'warn']);
  assert.equal(none.line, text.offLine.replaceAll('{app}', 'Bravo'));
  assert.equal(waiting.line, text.signInLine.replaceAll('{app}', 'Bravo'));
});

test('the row counts the codes that are left', () => {
  assert.match(encryptionCodesLeft(7, text), /7/);
  assert.equal(encryptionCodesLeft(0, text), text.codesNone);
});

test('the file of codes carries the name of the app', () => {
  assert.equal(encryptionCodesFile('ArrowLoop'), 'arrowloop-codes.txt');
  assert.equal(encryptionCodesFile('My App!'), 'my-app-codes.txt');
  assert.equal(encryptionCodesFile('…'), 'recovery-codes.txt');
});

test('new codes show until their window is left', async () => {
  const { flow } = card();
  await flow.make();
  assert.deepEqual(flow.state().codes, CODES);
  flow.close();
  assert.equal(flow.state().codes, null);
});

test('the download hands over the file and one code a line', async () => {
  const { flow, saved } = card();
  flow.download();
  assert.deepEqual(saved, []);
  await flow.make();
  flow.download();
  assert.deepEqual(saved, [['bravo-codes.txt', '7K2M9-QW4XR\nH3T8N-PZ6CV\n']]);
});

test('a refusal goes to the toasts and shakes the button', async () => {
  const { flow, said } = card({ onNewCodes: () => Promise.reject(new Error('The disk is full.')) });
  await flow.make();
  assert.deepEqual(said, [['fail', 'The disk is full.']]);
  assert.equal(flow.state().codes, null);
  assert.equal(flow.state().busy, false);
  assert.deepEqual(flow.state().refusal, { hook: 'encryption-codes', count: 1 });
});

test('a question the person cancelled opens no window and shakes nothing', async () => {
  const { flow, said } = card({ onNewCodes: async () => null });
  await flow.make();
  assert.deepEqual(said, []);
  assert.equal(flow.state().codes, null);
  assert.equal(flow.state().refusal, null);
});

test('a second press while the codes are made does nothing', async () => {
  let calls = 0;
  let done!: (codes: string[]) => void;
  const { flow } = card({ onNewCodes: () => (calls++, new Promise((ok) => (done = ok))) });
  const first = flow.make();
  await flow.make();
  done(CODES);
  await first;
  assert.equal(calls, 1);
});

test('with the sign-in off the first press asks for the password and makes nothing yet', async () => {
  let calls = 0;
  const { flow } = card({ signedOff: true, onNewCodes: async () => (calls++, CODES) });
  await flow.make();
  assert.equal(calls, 0);
  assert.equal(flow.state().asking, true);
  assert.equal(flow.state().codes, null);
});

test('with the sign-in off the codes come with the password that was typed', async () => {
  const seen: (string | undefined)[] = [];
  const { flow } = card({ signedOff: true, onNewCodes: async (password) => (seen.push(password), CODES) });
  await flow.make();
  flow.setPassword('hunter22');
  await flow.make();
  assert.deepEqual(seen, ['hunter22']);
  assert.deepEqual(flow.state().codes, CODES);
  assert.equal(flow.state().asking, false);
  assert.equal(flow.state().password, '');
});

test('an empty password is not sent', async () => {
  let calls = 0;
  const { flow } = card({ signedOff: true, onNewCodes: async () => (calls++, CODES) });
  await flow.make();
  await flow.make();
  assert.equal(calls, 0);
  assert.equal(flow.state().asking, true);
});

test('signed in, the codes come without a password', async () => {
  const seen: (string | undefined)[] = [];
  const { flow } = card({ onNewCodes: async (...args) => (seen.push(...(args as string[])), CODES) });
  await flow.make();
  assert.deepEqual(seen, []);
  assert.deepEqual(flow.state().codes, CODES);
});

test('a wrong password stays in the form, says so at the field and shakes the button', async () => {
  const { flow, said } = card({ signedOff: true, onNewCodes: async () => 'wrongPassword' });
  await flow.make();
  flow.setPassword('nope');
  await flow.make();
  assert.deepEqual(said, []);
  assert.equal(flow.state().asking, true);
  assert.equal(encryptionPasswordError(flow.state(), text), text.wrong);
  assert.deepEqual(flow.state().refusal, { hook: 'encryption-codes', count: 1 });
  flow.setPassword('nope2');
  assert.equal(encryptionPasswordError(flow.state(), text), undefined);
});

test('too many tries ask for a short wait at the field', async () => {
  const { flow } = card({ signedOff: true, onNewCodes: async () => 'throttled' });
  await flow.make();
  flow.setPassword('nope');
  await flow.make();
  assert.equal(encryptionPasswordError(flow.state(), text), text.throttled);
  assert.equal(flow.state().asking, true);
});

test('cancel closes the form and forgets the password', async () => {
  const { flow } = card({ signedOff: true });
  await flow.make();
  flow.setPassword('hunter22');
  flow.cancel();
  assert.equal(flow.state().asking, false);
  assert.equal(flow.state().password, '');
});

test('the card speaks the language it is given', () => {
  const de = componentText('de').encryptionCard;
  assert.equal(de.title, 'Verschlüsselung');
  assert.match(de.hint, /\{app\}/);
  assert.ok(de.confirmButton.overwrite);
  assert.equal(de.current, componentText('de').appPasswordCard.current);
  assert.ok(de.passwordField.show);
});

test('one set of codes says that a code also replaces a missing phone', () => {
  assert.doesNotMatch(encryptionCodesWords(text, false).hint, /phone/);
  assert.match(encryptionCodesWords(text, true).hint, /password.*phone.*another machine/);
  assert.match(encryptionCodesWords(text, true).text, /password or a missing phone/);
});
