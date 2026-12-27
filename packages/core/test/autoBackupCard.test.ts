import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUTO_BACKUP_CARD_KEYS, AUTO_BACKUP_CARD_TEXT, AUTO_BACKUP_DEFAULTS, backupCount, backupCredentialsRow, backupGuard, backupKept, backupPasswordRow, backupShackle, backupSlots, backupStatusLine, dayUnit, nextBackup } from '../src/autoBackupCard.ts';
import { componentText } from '../src/componentTexts.ts';

test('a password typed twice can be set, and a set password can go', () => {
  assert.deepEqual(backupPasswordRow(false, true), { canSave: true, canRemove: false });
  assert.deepEqual(backupPasswordRow(true, false), { canSave: false, canRemove: true });
  assert.deepEqual(backupPasswordRow(false, false), { canSave: false, canRemove: false });
});

test('while the password is being written neither button takes a press', () => {
  assert.deepEqual(backupPasswordRow(true, true, true), { canSave: false, canRemove: false });
});

test('the English words are the English table, with the field and the clock beside them', () => {
  const t = componentText('en').autoBackupCard;
  assert.equal(t.title, AUTO_BACKUP_CARD_TEXT.title);
  assert.equal(t.passwordSave, 'Set password');
  assert.equal(t.passwordField.show, 'Show');
  assert.equal(t.timePicker.hour, 'Hours');
});

test('the card speaks the language it is given', () => {
  const t = componentText('de').autoBackupCard;
  assert.equal(t.running, 'Sichert automatisch');
  assert.equal(t.everyDaysShort, 'Abstand');
  assert.equal(t.passwordSave, 'Passwort setzen');
  assert.equal(t.passwordRemove, 'Passwort entfernen');
  assert.match(t.hint, /\{app\}/);
});

const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);

test('the next copy is due the set number of days after the newest, at the set time', () => {
  assert.deepEqual(nextBackup(at(8, 3), 3, '03:00', at(8, 12)), at(11, 3));
  assert.deepEqual(nextBackup(at(8, 3), 1, '15:10', at(8, 12)), at(9, 15, 10));
});

test('the days field says one day and several days in the language of the interface', () => {
  assert.deepEqual([1, 7].map((n) => dayUnit(n, 'en')), ['day', 'days']);
  assert.deepEqual([1, 7].map((n) => dayUnit(n, 'de')), ['Tag', 'Tage']);
  assert.deepEqual([1, 3, 7].map((n) => dayUnit(n, 'ru')), ['день', 'дня', 'дней']);
});

test('without a copy, or with one overdue, the next is the next time the clock passes the set time', () => {
  assert.deepEqual(nextBackup(null, 7, '15:10', at(8, 12)), at(8, 15, 10));
  assert.deepEqual(nextBackup(null, 7, '03:00', at(8, 12)), at(9, 3));
  assert.deepEqual(nextBackup(at(1, 3), 2, '03:00', at(8, 12)), at(9, 3));
});

test('the status line says how long ago the newest copy was made and when the next is due', () => {
  const now = at(8, 12);
  const on = { on: true, everyDays: 1, at: '15:10', keep: 14, folder: '' };
  assert.equal(backupStatusLine(on, at(8, 9), AUTO_BACKUP_CARD_TEXT, 'en', now), 'Backed up 3 hours ago · next tomorrow at 15:10');
  assert.equal(backupStatusLine({ ...on, everyDays: 3 }, at(8, 9), AUTO_BACKUP_CARD_TEXT, 'en', now), 'Backed up 3 hours ago · next on Dec 11 at 15:10');
  assert.equal(backupStatusLine(on, null, componentText('de').autoBackupCard, 'de', now), 'Noch keine Sicherung · nächste heute um 15:10');
});

test('with the switch off or no time of day the status line only looks back', () => {
  const now = at(8, 12);
  assert.equal(backupStatusLine({ on: false, everyDays: 1, at: '03:00', keep: 7, folder: '' }, at(8, 9), AUTO_BACKUP_CARD_TEXT, 'en', now), 'Backed up 3 hours ago');
  assert.equal(backupStatusLine({ on: true, everyDays: 3, keep: 7, folder: '' }, null, AUTO_BACKUP_CARD_TEXT, 'en', now), 'No backup yet');
});

test('the bar has a pill per copy kept, filled for those there and dashed for the next', () => {
  assert.deepEqual(backupSlots(2, 4, true), ['kept', 'kept', 'next', 'free']);
  assert.deepEqual(backupSlots(2, 4, false), ['kept', 'kept', 'free', 'free']);
  assert.deepEqual(backupSlots(9, 4, true), ['kept', 'kept', 'kept', 'kept']);
});

test('past thirty copies the bar stays thirty pills long and fills in proportion', () => {
  const slots = backupSlots(50, 100, true);
  assert.equal(slots.length, 30);
  assert.equal(slots.filter((s) => s === 'kept').length, 15);
  assert.equal(slots[15], 'next');
});

test('the line under the bar counts the copies there against those kept', () => {
  assert.equal(backupKept(9, 14, AUTO_BACKUP_CARD_TEXT), '9 of 14 kept');
  assert.equal(backupKept(20, 14, componentText('de').autoBackupCard), '14 von 14 aufbewahrt');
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
  assert.deepEqual(AUTO_BACKUP_CARD_KEYS, { save: 'save', remove: 'delete' });
});

test('a set password heads the band, which says whether the credentials go in', () => {
  const t = AUTO_BACKUP_CARD_TEXT;
  const lock = { locked: true, passwordCall: true, sealed: true };
  assert.deepEqual(backupGuard(lock, true, t, 'Vault'), { title: 'Protected by a password', line: 'Stored credentials go in encrypted.', tone: 'accent' });
  assert.deepEqual(backupGuard(lock, false, t, 'Vault'), { title: 'Protected by a password', line: 'Credentials stay out.', tone: 'accent' });
  assert.deepEqual(backupGuard(lock, undefined, t, 'Vault'), { title: 'Protected by a password', line: undefined, tone: 'accent' });
});

test('without a password the band says what one would bring', () => {
  const g = backupGuard({ locked: false, passwordCall: true, sealed: true }, false, AUTO_BACKUP_CARD_TEXT, 'Vault');
  assert.deepEqual(g, { title: 'No password', line: 'Set a password to back up credentials too.', tone: 'accent' });
});

test('an app with its own key says it locks the copies', () => {
  assert.deepEqual(backupGuard({ locked: false, passwordCall: false, sealed: true }, true, AUTO_BACKUP_CARD_TEXT, 'Vault'), {
    title: 'Locked by Vault',
    line: 'Vault locks the passwords in every backup with a key of its own, so there is no password to set here.',
    tone: 'accent',
  });
});

test('an app that leaves the copies unlocked says so and warns about the folder', () => {
  const g = backupGuard({ locked: false, passwordCall: false, sealed: false }, false, AUTO_BACKUP_CARD_TEXT, 'Vault');
  assert.equal(g.title, 'Not locked');
  assert.match(g.line!, /^Vault leaves the backups unlocked/);
  assert.equal(g.tone, 'warn');
});

test('the padlock stands open until something locks the copies', () => {
  const open = backupShackle({ locked: false, passwordCall: true, sealed: true });
  const shut = backupShackle({ locked: true, passwordCall: true, sealed: true });
  assert.notEqual(open, shut);
  assert.equal(backupShackle({ locked: false, passwordCall: false, sealed: false }), open);
  assert.equal(backupShackle({ locked: false, passwordCall: false, sealed: true }), shut);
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

test('the card has its words in every language', () => {
  for (const lang of ['en', 'de', 'ja', 'ar']) {
    const t = componentText(lang).autoBackupCard;
    for (const key of ['running', 'stopped', 'last', 'nextToday', 'nextTomorrow', 'nextOn', 'kept', 'everyDaysShort', 'atShort', 'keepShort', 'folderShort', 'guarded', 'carried', 'leftOut', 'open', 'openHint', 'credentialsShort', 'credentials', 'credentialsWaiting', 'credentialsUnlocked'] as const) assert.ok(t[key], `${lang} ${key}`);
    for (const key of ['last', 'nextToday', 'nextTomorrow']) assert.match(t[key as 'last'], key === 'last' ? /\{when\}/ : /\{at\}/, `${lang} ${key}`);
    assert.match(t.nextOn, /\{day\}.*\{at\}|\{at\}.*\{day\}/s, `${lang} nextOn`);
    assert.match(t.kept, /\{count\}.*\{keep\}|\{keep\}.*\{count\}/s, `${lang} kept`);
  }
  assert.equal(componentText('de').autoBackupCard.confirmButton.remove, componentText('de').confirmButton.remove);
});
