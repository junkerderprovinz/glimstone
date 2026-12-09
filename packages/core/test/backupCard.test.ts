import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_CARD_KEYS, BACKUP_CARD_TEXT, BackupPasswordError, backupExportReady, backupFileName, isBackupPasswordError } from '../src/backupCard.ts';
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
