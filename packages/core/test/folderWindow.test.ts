import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FOLDER_WINDOW_TEXT,
  FolderNoAnswer,
  folderCrumbs,
  folderCrumbsText,
  folderMade,
  folderMatches,
  folderNoAnswerLine,
  folderOpen,
  type FolderListing,
} from '../src/folderWindow.ts';
import { componentText } from '../src/componentTexts.ts';

const read = (path: string, shown?: string) => folderCrumbs(path, shown).map((c) => `${c.before}${c.label}`).join('');
const paths = (path: string) => folderCrumbs(path).map((c) => c.path);

test('a Unix path starts at the root, and every folder on the way opens its own path', () => {
  assert.deepEqual(paths('/mnt/user/backups'), ['/', '/mnt', '/mnt/user', '/mnt/user/backups']);
  assert.equal(read('/mnt/user/backups'), '/mnt/user/backups');
});

test('a Windows path starts at its drive and keeps its backslashes', () => {
  assert.deepEqual(paths('C:\\Users\\jo'), ['C:\\', 'C:\\Users', 'C:\\Users\\jo']);
  assert.equal(read('C:\\Users\\jo'), 'C:\\Users\\jo');
});

test("a remote starts at its name and colon, with a space before the first folder", () => {
  assert.deepEqual(paths('nas:media/films'), ['nas:', 'nas:media', 'nas:media/films']);
  assert.equal(read('nas:media/films'), 'nas: media/films');
});

test('a trailing separator adds no empty folder', () => {
  assert.deepEqual(paths('/mnt/user/'), ['/', '/mnt', '/mnt/user']);
});

test('the top of the tree has no crumbs', () => {
  assert.deepEqual(folderCrumbs(''), []);
});

test('the start reads as the app shows it when the folders after it match', () => {
  assert.equal(read('nas:media/films', 'My NAS: media/films'), 'My NAS: media/films');
  assert.deepEqual(folderCrumbs('nas:media', 'My NAS: media')[0], { label: 'My NAS:', path: 'nas:', before: '' });
});

test('a shown path that does not end in the folders is ignored', () => {
  assert.equal(read('/mnt/user', 'Somewhere else'), '/mnt/user');
});

const places = [
  { path: 'nas:', label: 'Family NAS' },
  { path: 'volume:wd-8f3a/', label: 'Backup disk' },
  { path: 'volume:wd', label: 'Old disk' },
  { path: '/mnt/user', label: 'Array' },
];
const readOn = (path: string, shown = '') => folderCrumbsText(folderCrumbs(path, shown, places));
const pathsOn = (path: string) => folderCrumbs(path, '', places).map((c) => c.path);

test("a remote known by an id starts with the place's name and its colon", () => {
  assert.equal(readOn('nas:'), 'Family NAS:');
  assert.equal(readOn('nas:photos/2025'), 'Family NAS: photos/2025');
  assert.deepEqual(pathsOn('nas:photos/2025'), ['nas:', 'nas:photos', 'nas:photos/2025']);
});

test("a drive known by an id starts with the place's name", () => {
  assert.equal(readOn('volume:wd-8f3a/'), 'Backup disk');
  assert.equal(readOn('volume:wd-8f3a/arrowloop/2026'), 'Backup disk/arrowloop/2026');
  assert.deepEqual(pathsOn('volume:wd-8f3a/arrowloop'), ['volume:wd-8f3a/', 'volume:wd-8f3a/arrowloop']);
});

test('a place without a closing separator leads only to its own folders', () => {
  assert.deepEqual(pathsOn('volume:wd/a'), ['volume:wd', 'volume:wd/a']);
  assert.equal(readOn('volume:wd/a'), 'Old disk/a');
  assert.equal(readOn('volume:wd2/a'), 'volume: wd2/a');
});

test("a path from a remote's root keeps its slash in the start and in every folder's path", () => {
  assert.deepEqual(paths('nas:/srv/media'), ['nas:/', 'nas:/srv', 'nas:/srv/media']);
  assert.equal(read('nas:/srv/media'), 'nas:/srv/media');
  assert.equal(read('nas:/srv/media', 'Home NAS: /srv/media'), 'Home NAS: /srv/media');
  assert.deepEqual(folderCrumbs('nas:/', 'Home NAS: /'), [{ label: 'Home NAS: /', path: 'nas:/', before: '' }]);
});

test("a path from a named remote's root starts with the place's name, its colon and the slash", () => {
  assert.equal(readOn('nas:/'), 'Family NAS: /');
  assert.equal(readOn('nas:/srv/media'), 'Family NAS: /srv/media');
  assert.deepEqual(pathsOn('nas:/srv/media'), ['nas:/', 'nas:/srv', 'nas:/srv/media']);
});

test('a place on a plain folder leaves the path as written', () => {
  assert.equal(readOn('/mnt/user/backups'), '/mnt/user/backups');
});

test("what the app shows wins over the place's name", () => {
  assert.equal(readOn('nas:photos', 'Our NAS: photos'), 'Our NAS: photos');
});

test('a place that did not answer is named by its label, or by the id before its colon', () => {
  const text = { noAnswer: '{place} did not answer.' };
  assert.equal(folderNoAnswerLine(text, 'nas:photos', places), 'Family NAS did not answer.');
  assert.equal(folderNoAnswerLine(text, 'cabin:', places), 'cabin did not answer.');
  assert.equal(folderNoAnswerLine(FOLDER_WINDOW_TEXT, 'volume:wd-8f3a/', places), "Backup disk didn't answer. Check that it's switched on and reachable, then try again.");
});

test('the search narrows by name, in any case, and an empty one keeps every folder', () => {
  const entries = [
    { name: 'ArrowLoop', path: '/b/ArrowLoop' },
    { name: 'bombvault', path: '/b/bombvault' },
    { name: 'Rechner', path: '/b/Rechner' },
  ];
  assert.deepEqual(folderMatches(entries, '  LOOP ').map((e) => e.name), ['ArrowLoop']);
  assert.deepEqual(folderMatches(entries, 'r').map((e) => e.name), ['ArrowLoop', 'Rechner']);
  assert.equal(folderMatches(entries, '   '), entries);
});

test('the window has its words in every language, German in du-form', () => {
  assert.deepEqual(componentText('en').folderWindow, FOLDER_WINDOW_TEXT);
  assert.equal(componentText('de').folderWindow.selected, 'Gewählt');
  assert.equal(componentText('de').folderWindow.search, 'Ordner suchen');
  assert.equal(componentText('de').folderWindow.retry, 'Noch mal versuchen');
});

const top: FolderListing = { path: '', entries: [{ name: '/', path: '/' }] };
const browse = async (path: string, hidden: boolean): Promise<FolderListing> => {
  if (path === '') return top;
  if (path === '/mnt') return { path, parent: '/', entries: hidden ? [{ name: '.cache', path: '/mnt/.cache' }] : [] };
  throw new Error(`No such folder: ${path}`);
};

test('a folder that lists answers with its listing', async () => {
  assert.deepEqual(await folderOpen(browse, '/mnt', true), { listing: { path: '/mnt', parent: '/', entries: [{ name: '.cache', path: '/mnt/.cache' }] }, error: '', silent: '' });
});

test('an unusable start opens the top of the tree instead of an error', async () => {
  assert.deepEqual(await folderOpen(browse, 'D:\\Old', false, true), { listing: top, error: '', silent: '' });
});

test('a folder opened later that cannot be listed says why and lists nothing', async () => {
  assert.deepEqual(await folderOpen(browse, '/gone', false), { listing: null, error: 'No such folder: /gone', silent: '' });
});

const quiet = async (path: string): Promise<FolderListing> => {
  if (path === '') return top;
  throw new FolderNoAnswer();
};

test('a place that does not answer is named as silent, with no message and nothing listed', async () => {
  assert.deepEqual(await folderOpen(quiet, 'cabin:photos', false), { listing: null, error: '', silent: 'cabin:photos' });
});

test('a start that gets no answer opens the top and stays silent', async () => {
  assert.deepEqual(await folderOpen(quiet, 'cabin:', false, true), { listing: top, error: '', silent: 'cabin:' });
});

test('a new folder takes its name without the spaces around it, and a refusal says why', async () => {
  const make = async (parent: string, name: string) => {
    if (name.includes('/')) throw new Error('A folder name cannot hold a slash.');
    return `${parent}/${name}`;
  };
  assert.deepEqual(await folderMade(make, '/mnt', '  films '), { path: '/mnt/films', error: '' });
  assert.deepEqual(await folderMade(make, '/mnt', 'a/b'), { path: '', error: 'A folder name cannot hold a slash.' });
});
