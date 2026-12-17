import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUTO_BACKUP_CARD_KEYS, AUTO_BACKUP_CARD_TEXT, AUTO_BACKUP_DEFAULTS, backupCount, backupCredentialsRow, backupKeyRow, backupPasswordRow, latestBackup } from '../src/autoBackupCard.ts';
import { componentText } from '../src/componentTexts.ts';

test('a typed password saves while none is set', () => {
  assert.deepEqual(backupPasswordRow(false, 'hunter2'), { action: 'save', canSave: true, canRemove: false });
});

test('a typed password replaces the one that is set', () => {
  assert.deepEqual(backupPasswordRow(true, 'hunter2'), { action: 'replace', canSave: true, canRemove: true });
});

test('with nothing typed there is nothing to save, and a set password can still go', () => {
  assert.deepEqual(backupPasswordRow(true, ''), { action: 'replace', canSave: false, canRemove: true });
  assert.deepEqual(backupPasswordRow(false, ''), { action: 'save', canSave: false, canRemove: false });
});

test('while the password is being written neither button takes a press', () => {
  assert.deepEqual(backupPasswordRow(true, 'hunter2', true), { action: 'replace', canSave: false, canRemove: false });
});

test('the English words are the English table, with the field and the clock beside them', () => {
  const t = componentText('en').autoBackupCard;
  assert.equal(t.title, AUTO_BACKUP_CARD_TEXT.title);
  assert.equal(t.passwordReplace, 'Replace password');
  assert.equal(t.passwordField.show, 'Show');
  assert.equal(t.timePicker.hour, 'Hours');
});

test('the card speaks the language it is given', () => {
  const t = componentText('de').autoBackupCard;
  assert.equal(t.passwordReplace, 'Passwort ersetzen');
  assert.equal(t.passwordRemove, 'Passwort entfernen');
  assert.match(t.hint, /\{app\}/);
});

test('the latest backup reads as a time before now, or as none yet', () => {
  const now = new Date('2026-12-08T12:00:00Z');
  assert.equal(latestBackup(new Date('2026-12-08T09:00:00Z'), AUTO_BACKUP_CARD_TEXT, 'en', now), '3 hours ago');
  assert.equal(latestBackup(null, AUTO_BACKUP_CARD_TEXT, 'en', now), 'None yet');
  assert.equal(latestBackup(undefined, componentText('de').autoBackupCard, 'de', now), 'Noch keine');
});

test('a fresh schedule backs up daily at three and keeps a week', () => {
  assert.deepEqual(AUTO_BACKUP_DEFAULTS, { on: true, everyDays: 1, at: '03:00', keep: 7, folder: '' });
});

test('a typed count counts once it is a whole number in range', () => {
  assert.equal(backupCount('14', 365), 14);
  assert.equal(backupCount('0', 365), null);
  assert.equal(backupCount('366', 365), null);
  assert.equal(backupCount('2.5', 365), null);
  assert.equal(backupCount('', 365), null);
});

test('the buttons carry the keys an app resolves its glyphs by', () => {
  assert.deepEqual(AUTO_BACKUP_CARD_KEYS, { save: 'save', replace: 'save', remove: 'delete' });
});

test('an app with its own key says it locks the copies', () => {
  assert.deepEqual(backupKeyRow(true, AUTO_BACKUP_CARD_TEXT, 'Vault'), {
    value: 'Locked by Vault',
    hint: 'Vault locks the passwords in every backup with a key of its own, so there is no password to set here.',
    tone: undefined,
  });
});

test('an app that leaves the copies unlocked says so and warns about the folder', () => {
  const row = backupKeyRow(false, AUTO_BACKUP_CARD_TEXT, 'Vault');
  assert.equal(row.value, 'Not locked');
  assert.match(row.hint, /^Vault leaves the backups unlocked/);
  assert.equal(row.tone, 'warn');
});

test('the credentials go along only once the copies are locked', () => {
  const t = AUTO_BACKUP_CARD_TEXT;
  assert.deepEqual(backupCredentialsRow(true, { locked: true, passwordCall: true, sealed: true }, t), { checked: true, refused: undefined });
  assert.deepEqual(backupCredentialsRow(false, { locked: true, passwordCall: true, sealed: true }, t), { checked: false, refused: undefined });
  assert.deepEqual(backupCredentialsRow(true, { locked: false, passwordCall: true, sealed: true }, t), { checked: false, refused: t.credentialsWaiting });
});

test('an app with its own key carries the credentials without a password, and an unlocked one never does', () => {
  const t = AUTO_BACKUP_CARD_TEXT;
  assert.deepEqual(backupCredentialsRow(true, { locked: false, passwordCall: false, sealed: true }, t), { checked: true, refused: undefined });
  assert.deepEqual(backupCredentialsRow(true, { locked: false, passwordCall: false, sealed: false }, t), { checked: false, refused: t.credentialsUnlocked });
});

test('the card names its groups and the credentials switch in every language', () => {
  for (const lang of ['en', 'de', 'ja']) {
    const t = componentText(lang).autoBackupCard;
    for (const key of ['groupPlan', 'groupPlace', 'groupProtect', 'passwordNew', 'credentials', 'credentialsHint', 'credentialsWaiting', 'credentialsUnlocked'] as const) assert.ok(t[key], `${lang} ${key}`);
  }
  assert.equal(componentText('de').autoBackupCard.credentials, 'Zugangsdaten mitsichern');
  assert.equal(componentText('de').autoBackupCard.confirmButton.remove, componentText('de').confirmButton.remove);
});
