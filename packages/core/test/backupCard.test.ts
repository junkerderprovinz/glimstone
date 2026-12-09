import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_CARD_KEYS, BACKUP_CARD_TEXT, BackupPasswordError, backupExportReady, backupExtension, backupFileName, backupImportQuestion, backupSecret, isBackupPasswordError, readBackupFile, type BackupAsked } from '../src/backupCard.ts';
import { componentText } from '../src/componentTexts.ts';

test("the file is named after the app and the day", () => {
  assert.equal(backupFileName('Bravo', new Date(2026, 11, 9, 23, 30)), 'bravo-2026-12-09.json');
});

test("an app's name with spaces or marks still makes a plain file name", () => {
  assert.equal(backupFileName('Castle Parcel!', new Date(2026, 0, 5)), 'castle-parcel-2026-01-05.json');
});

test('an export without a password goes at once', () => {
  assert.equal(backupExportReady('', false), true);
});

test('a typed password waits until it is typed again the same', () => {
  assert.equal(backupExportReady('castle-keep', false), false);
  assert.equal(backupExportReady('castle-keep', true), true);
});

test('a password the file refuses is told apart from any other failure', () => {
  assert.equal(isBackupPasswordError(new BackupPasswordError()), true);
  assert.equal(isBackupPasswordError(new Error('disk full')), false);
  assert.equal(isBackupPasswordError('wrong'), false);
});

test('a refusal from another copy of the package still counts as the password', () => {
  const other = Object.assign(new Error('nope'), { name: 'BackupPasswordError' });
  assert.equal(isBackupPasswordError(other), true);
});

test('the buttons ask for the export and import glyphs', () => {
  assert.deepEqual(BACKUP_CARD_KEYS, { export: 'export', import: 'import' });
});

test('the English words are the English table, with the field beside them', () => {
  const t = componentText('en').backupCard;
  assert.equal(t.title, BACKUP_CARD_TEXT.title);
  assert.equal(t.export, 'Export settings');
  assert.equal(t.passwordField.show, 'Show');
});

test('another language brings its own words', () => {
  assert.equal(componentText('de').backupCard.import, 'Einstellungen importieren');
});

test('a sealed export or a zip keeps its own ending', () => {
  assert.equal(backupFileName('Bravo', new Date(2026, 11, 9), 'sealed'), 'bravo-2026-12-09.sealed');
  assert.equal(backupExtension('{}', false), 'json');
  assert.equal(backupExtension(new Blob(['PK'], { type: 'application/zip' }), false), 'zip');
  assert.equal(backupExtension(new Blob(['{}'], { type: 'application/json' }), false), 'json');
  assert.equal(backupExtension(new Blob(['x']), true), 'sealed');
});

test('a file without a lock asks for nothing, a locked one for its password', () => {
  assert.equal(backupSecret(undefined, BACKUP_CARD_TEXT), null);
  assert.equal(backupSecret(false, BACKUP_CARD_TEXT), null);
  assert.deepEqual(backupSecret(true, BACKUP_CARD_TEXT), { label: 'Password', note: BACKUP_CARD_TEXT.locked, wrong: BACKUP_CARD_TEXT.wrongPassword });
});

test("a file locked with another install's key asks in the app's words", () => {
  const key = { label: 'App key', note: 'Enter the key of the install that made this file.', wrong: 'That key does not open this file.' };
  assert.deepEqual(backupSecret(key, BACKUP_CARD_TEXT), key);
});

test('the import window asks to replace the settings, or to confirm the report once it is in', () => {
  const file = { name: 'bravo.json', text: '{}', data: new Blob(['{}']) };
  const asked: BackupAsked = { file, secret: null, wrong: false, key: '' };
  assert.match(backupImportQuestion(asked, BACKUP_CARD_TEXT, false)!, /^Replace every setting with the ones in bravo\.json\?/);
  assert.equal(backupImportQuestion({ ...asked, secret: backupSecret(true, BACKUP_CARD_TEXT) }, BACKUP_CARD_TEXT, true), null);
  assert.equal(backupImportQuestion({ ...asked, report: ['Theme: dark'] }, BACKUP_CARD_TEXT, true), 'Here is what bravo.json holds. Import these settings in place of the current ones?');
});

test('a picked file comes with its bytes as well as its text', async () => {
  const blob = new File(['PK'], 'bravo.zip', { type: 'application/zip' });
  const input = { files: [blob], value: 'bravo.zip' } as unknown as HTMLInputElement;
  const file = (await readBackupFile(input))!;
  assert.equal(file.name, 'bravo.zip');
  assert.equal(file.data, blob);
  assert.equal(input.value, '');
});
