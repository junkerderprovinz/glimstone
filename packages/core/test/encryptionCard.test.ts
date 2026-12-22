import { test } from 'node:test';
import assert from 'node:assert/strict';
import { componentText } from '../src/componentTexts.ts';
import { lockShackle } from '../src/autoBackupCard.ts';
import { createEncryptionCardFlow, encryptionBand, encryptionCodesFile, encryptionCodesLeft, ENCRYPTION_CARD_TEXT as text, type EncryptionCardOptions } from '../src/encryptionCard.ts';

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
  assert.deepEqual(flow.state(), { codes: null, busy: false, refusal: { hook: 'encryption-codes', count: 1 } });
});

test('a question the person cancelled opens no window and shakes nothing', async () => {
  const { flow, said } = card({ onNewCodes: async () => null });
  await flow.make();
  assert.deepEqual(said, []);
  assert.deepEqual(flow.state(), { codes: null, busy: false, refusal: null });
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

test('the card speaks the language it is given', () => {
  const de = componentText('de').encryptionCard;
  assert.equal(de.title, 'Verschlüsselung');
  assert.match(de.hint, /\{app\}/);
  assert.ok(de.confirmButton.overwrite);
});
